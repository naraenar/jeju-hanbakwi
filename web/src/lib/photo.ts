// 리뷰 사진을 올리기 전에 브라우저에서 줄입니다(긴 변 1280px JPEG, 1MB 이하).
// 휴대폰 사진은 한 장에 3~10MB 라서 그대로 보내면 서버(Vercel)가 한 번에 받는 크기(4.5MB)를 넘기 때문입니다.
// 크기 계산은 순수 함수 fitSize(lib/reviews.ts)로 테스트하고, 여기는 캔버스로 그리기만 합니다.
import { fitSize, PHOTO_MAX_BYTES } from "./reviews";

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/** 사진 파일 → 줄인 JPEG. 열 수 없는 사진이면 화면에 보여 줄 한국어 오류를 던집니다 */
export async function shrinkPhoto(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    // imageOrientation: 휴대폰으로 세워 찍은 사진이 눕지 않게 사진 속 방향 정보를 따릅니다
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("이 사진은 열 수 없어요. JPEG · PNG 사진을 골라 주세요.");
  }
  const { width, height } = fitSize(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  // 보통 첫 번째 품질에서 0.2~0.5MB. 그래도 크면 품질을 조금씩 낮춥니다
  for (const quality of [0.85, 0.72, 0.6]) {
    const blob = await toJpeg(canvas, quality);
    if (blob && blob.size <= PHOTO_MAX_BYTES) return blob;
  }
  throw new Error("사진을 줄이지 못했어요. 다른 사진을 골라 주세요.");
}
