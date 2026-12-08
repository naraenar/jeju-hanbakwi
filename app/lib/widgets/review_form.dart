// 리뷰 쓰기 · 고치기 칸 (웹 components/ReviewForm.tsx 와 같은 일): 글(10~500자) + 사진(남길 것 + 새것 합쳐 3장).
// 사진은 폰 사진첩에서 고르고, 고를 때 긴 변 1280px JPEG 로 줄여 받습니다(서버가 한 장 1MB 까지 받음).
// 저장은 부모가 넘긴 onSave 가 하고, 실패하면 그 문구를 칸 아래에 보여 줍니다.

import 'dart:typed_data';

import 'package:image_picker/image_picker.dart';
import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../models/review.dart';
import '../theme.dart';

/// 사진첩에서 사진을 [max] 장까지 골라 줄인 JPEG 바이트로. 테스트에서는 가짜를 넣습니다
typedef PhotoPicker = Future<List<Uint8List>> Function(int max);

Future<List<Uint8List>> pickPhotosFromGallery(int max) async {
  final picker = ImagePicker();
  // 여러 장 고르기는 2장 이상만 허락돼서, 한 장 남았을 때는 한 장 고르기로
  final List<XFile> files;
  if (max == 1) {
    final one = await picker.pickImage(source: ImageSource.gallery, maxWidth: photoMaxSide, maxHeight: photoMaxSide, imageQuality: 85);
    files = one == null ? [] : [one];
  } else {
    files = await picker.pickMultiImage(maxWidth: photoMaxSide, maxHeight: photoMaxSide, imageQuality: 85, limit: max);
  }
  return [for (final f in files.take(max)) await f.readAsBytes()];
}

class ReviewForm extends StatefulWidget {
  const ReviewForm({super.key, this.initial, required this.busy, required this.onSave, required this.onCancel, this.pickPhotos = pickPhotosFromGallery});

  /// 고칠 때 내 리뷰 (처음 쓰면 null)
  final Review? initial;
  final bool busy;

  /// 저장. 실패하면 보여 줄 문구, 성공하면 null
  final Future<String?> Function(ReviewDraft draft) onSave;
  final VoidCallback onCancel;
  final PhotoPicker pickPhotos;

  @override
  State<ReviewForm> createState() => _ReviewFormState();
}

class _ReviewFormState extends State<ReviewForm> {
  late final TextEditingController _body = TextEditingController(text: widget.initial?.body ?? '');
  late final List<String> _kept = [...?widget.initial?.photos];
  final List<Uint8List> _added = [];
  bool _preparing = false;
  String? _error;

  @override
  void dispose() {
    _body.dispose();
    super.dispose();
  }

  Future<void> _addPhotos() async {
    final left = photosLeft(_kept.length, _added.length);
    if (left == 0) return;
    setState(() => _preparing = true);
    try {
      final picked = await widget.pickPhotos(left);
      if (!mounted) return;
      setState(() => _added.addAll(picked.take(left)));
    } catch (_) {
      if (mounted) setState(() => _error = '사진을 가져오지 못했어요. 다시 골라 주세요.');
    } finally {
      if (mounted) setState(() => _preparing = false);
    }
  }

  Future<void> _save() async {
    final wrong = reviewBodyError(_body.text);
    if (wrong != null) {
      setState(() => _error = wrong);
      return;
    }
    setState(() => _error = null);
    final failed = await widget.onSave(ReviewDraft(body: _body.text.trim(), keep: [..._kept], photos: [..._added]));
    if (mounted && failed != null) setState(() => _error = failed);
  }

  @override
  Widget build(BuildContext context) {
    const text = Brand.review;
    final left = photosLeft(_kept.length, _added.length);
    final busy = widget.busy || _preparing;
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: AppColors.green100, borderRadius: BorderRadius.circular(AppRadius.card)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        TextField(
          controller: _body,
          minLines: 4,
          maxLines: 8,
          maxLength: reviewMax,
          // 초점이 가면 커서 줄만이 아니라 칸 아래쪽 · 글자 수까지 자판 위로 보이게 넉넉히 끌어올립니다
          scrollPadding: const EdgeInsets.fromLTRB(20, 20, 20, 160),
          style: bodyText(AppText.body, color: AppColors.soil900),
          decoration: InputDecoration(
            hintText: text.placeholder,
            // 알약 모양 기본 칸 대신 여러 줄에 맞는 둥근 상자
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(AppRadius.inner),
              borderSide: const BorderSide(color: AppColors.green300, width: 2),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(AppRadius.inner),
              borderSide: const BorderSide(color: AppColors.green300, width: 2),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(AppRadius.inner),
              borderSide: const BorderSide(color: AppColors.green600, width: 2),
            ),
            contentPadding: const EdgeInsets.all(14),
          ),
          onChanged: (_) {
            if (_error != null) setState(() => _error = null);
          },
        ),
        const SizedBox(height: 8),
        Wrap(spacing: 8, runSpacing: 8, children: [
          for (final url in _kept)
            _Thumb(
              image: Image.network(url,
                  fit: BoxFit.cover,
                  // 사진을 못 받아도 칸은 그대로 (빼기는 할 수 있게)
                  errorBuilder: (_, _, _) => const ColoredBox(color: AppColors.soil200, child: Icon(Icons.image_not_supported))),
              onRemove: busy ? null : () => setState(() => _kept.remove(url))),
          for (final bytes in _added)
            _Thumb(image: Image.memory(bytes, fit: BoxFit.cover), onRemove: busy ? null : () => setState(() => _added.remove(bytes))),
          if (left > 0)
            SizedBox(
              width: 72,
              height: 72,
              child: OutlinedButton(
                onPressed: busy ? null : _addPhotos,
                style: OutlinedButton.styleFrom(
                  padding: EdgeInsets.zero,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.inner)),
                ),
                child: _preparing
                    ? const SizedBox.square(dimension: 18, child: CircularProgressIndicator(strokeWidth: 2))
                    : Column(mainAxisSize: MainAxisSize.min, children: [
                        const Icon(Icons.add_a_photo, size: 20),
                        Text(text.addPhoto, style: displayText(11, color: AppColors.soil700)),
                      ]),
              ),
            ),
        ]),
        if (_preparing) ...[
          const SizedBox(height: 4),
          Text(text.preparing, style: bodyText(AppText.caption, color: AppColors.soil600)),
        ],
        if (_error != null) ...[
          const SizedBox(height: 8),
          Text(_error!, style: bodyText(AppText.caption, color: AppColors.error)),
        ],
        const SizedBox(height: 12),
        Row(children: [
          Expanded(child: OutlinedButton(onPressed: widget.busy ? null : widget.onCancel, child: Text(text.cancel))),
          const SizedBox(width: 8),
          Expanded(child: FilledButton(onPressed: busy ? null : _save, child: Text(widget.busy ? text.saving : text.save))),
        ]),
      ]),
    );
  }
}

/// 고른 사진 한 장 + 오른쪽 위 빼기 단추
class _Thumb extends StatelessWidget {
  const _Thumb({required this.image, required this.onRemove});
  final Widget image;
  final VoidCallback? onRemove;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: 72,
        height: 72,
        child: Stack(children: [
          Positioned.fill(child: ClipRRect(borderRadius: BorderRadius.circular(AppRadius.inner), child: image)),
          Positioned(
            top: 2,
            right: 2,
            child: Material(
              color: AppColors.soil900.withValues(alpha: 0.6),
              shape: const CircleBorder(),
              child: InkWell(
                customBorder: const CircleBorder(),
                onTap: onRemove,
                child: Tooltip(
                  message: Brand.review.removePhoto,
                  child: const Padding(padding: EdgeInsets.all(3), child: Icon(Icons.close, size: 14, color: AppColors.white)),
                ),
              ),
            ),
          ),
        ]),
      );
}
