import { useState } from 'react';
import { Check, Copy, Link2, Share2, X } from 'lucide-react';

interface ShareModalProps {
  open: boolean;
  shareUrl: string | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

export function ShareModal({
  open,
  shareUrl,
  loading,
  error,
  onClose,
  onRetry,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (!shareUrl || !navigator.share) return;
    try {
      await navigator.share({
        title: 'A snow globe card for you',
        text: 'Wipe the frost to reveal your snow globe card.',
        url: shareUrl,
      });
    } catch {
      // User canceled share sheet
    }
  };

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Share snow globe card"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[390px] rounded-2xl border border-[#f1e4dc]/18 bg-[#1d0b0e] p-6 text-[#f1e4dc] shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 opacity-80" />
            <h2 className="text-base font-semibold">Share your globe</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#f1e4dc]/70 hover:bg-[#f1e4dc]/10 hover:text-[#f1e4dc] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading && (
          <div className="py-6 text-center space-y-2">
            <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#f1e4dc]/25 border-t-[#f1e4dc]" />
            <p className="text-sm text-[#f1e4dc]/75">
              Creating your shareable link...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="space-y-4">
            <p className="rounded-lg border border-amber-300/30 bg-amber-950/50 px-3 py-2.5 text-xs text-amber-100 leading-relaxed">
              {error}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="w-full rounded-lg bg-[#f1e4dc] px-4 py-2.5 text-xs font-semibold text-[#2c090e] hover:bg-white transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && shareUrl && (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-[#f1e4dc]/75">
              Anyone with this link can open your snow globe, wipe away the frost, and flip between both photos.
            </p>

            <div className="flex items-center gap-2 rounded-lg border border-[#f1e4dc]/18 bg-black/25 p-1.5 pl-3">
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Shareable card link"
                className="min-w-0 flex-1 bg-transparent text-xs text-[#f1e4dc]/90 outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-[#f1e4dc] px-3 text-xs font-semibold text-[#2c090e] hover:bg-white transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#f1e4dc]/25 bg-[#f1e4dc]/10 px-4 py-2.5 text-xs font-medium text-[#f1e4dc] hover:bg-[#f1e4dc]/15 transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Send via Messages or another app</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
