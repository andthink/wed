import { timingSafeEqual } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const runtime = "nodejs";

const MAX_BODY_LENGTH = 10_000;
const MAX_UPLOAD_SIZE = 5_242_880;
const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const CONTENT_TYPES = {
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;

type AcceptedContentType = keyof typeof CONTENT_TYPES;

interface UploadPayload {
  fileId: string;
  guestName: string;
  contentType: AcceptedContentType;
  declaredSize: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const codesMatch = (received: string, expected: string): boolean => {
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);

  return (
    receivedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(receivedBuffer, expectedBuffer)
  );
};

const parsePayload = (value: unknown): UploadPayload | null => {
  if (!isRecord(value)) return null;

  const { fileId, guestName, contentType, declaredSize } = value;
  if (
    typeof fileId !== "string" ||
    !UUID_V4_PATTERN.test(fileId) ||
    typeof guestName !== "string" ||
    guestName.trim().length === 0 ||
    guestName.length > 200 ||
    typeof contentType !== "string" ||
    !(contentType in CONTENT_TYPES) ||
    typeof declaredSize !== "number" ||
    !Number.isSafeInteger(declaredSize) ||
    declaredSize <= 0 ||
    declaredSize > MAX_UPLOAD_SIZE
  ) {
    return null;
  }

  return {
    fileId,
    guestName: guestName.trim(),
    contentType: contentType as AcceptedContentType,
    declaredSize,
  };
};

const sanitizeGuestName = (guestName: string): string => {
  const sanitized = guestName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 35);

  return sanitized || "Ospite";
};

const errorResponse = (message: string, status: number) =>
  Response.json({ error: message }, { status });

export async function POST(request: Request) {
  const expectedCode = process.env.EVENT_UPLOAD_CODE;
  const receivedCode = request.headers.get("x-event-code") ?? "";

  if (!expectedCode) {
    return errorResponse("Servizio di caricamento non configurato.", 503);
  }

  if (!codesMatch(receivedCode, expectedCode)) {
    return errorResponse("Codice evento non valido.", 401);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return errorResponse("Formato della richiesta non valido.", 415);
  }

  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_LENGTH) {
    return errorResponse("La richiesta è troppo grande.", 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return errorResponse("La richiesta non è valida.", 400);
  }

  const payload = parsePayload(body);
  if (!payload) {
    return errorResponse("Controlla i dati della foto e riprova.", 400);
  }

  const accountId = process.env.R2_ACCOUNT_ID;
  const jurisdiction = /^(eu|fedramp)$/.test(process.env.R2_JURISDICTION ?? "")
    ? process.env.R2_JURISDICTION
    : "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.R2_BUCKET_NAME;
  const eventDate = process.env.EVENT_DATE_FOLDER;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !eventDate) {
    console.error("R2 upload integration is missing server configuration.");
    return errorResponse("Il servizio foto non è configurato.", 503);
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    console.error("EVENT_DATE_FOLDER must use YYYY-MM-DD format.");
    return errorResponse("Il servizio foto non è configurato correttamente.", 503);
  }

  const safeGuestName = sanitizeGuestName(payload.guestName);
  const extension = CONTENT_TYPES[payload.contentType];
  const key = `uploads/${eventDate}/${safeGuestName}/${payload.fileId}.${extension}`;

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.${jurisdiction ? `${jurisdiction}.` : ""}r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });

  try {
    const uploadUrl = await getSignedUrl(
      client,
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        ContentType: payload.contentType,
        ContentLength: payload.declaredSize,
      }),
      { expiresIn: 90 },
    );

    return Response.json({ uploadUrl, key });
  } catch (error) {
    console.error("Could not create an R2 upload URL.", error);
    return errorResponse("Non è stato possibile preparare il caricamento.", 502);
  }
}
