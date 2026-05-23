'use client';
import { useEffect, useState } from 'react';
import { Modal } from './Modal';

export function HelpModal() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function h() {
      setOpen(true);
    }
    window.addEventListener('ferrotype:help', h);
    return () => window.removeEventListener('ferrotype:help', h);
  }, []);
  return (
    <Modal open={open} onClose={() => setOpen(false)} title="How comments work" size="md">
      <div className="space-y-3 text-[14px]" style={{ color: 'var(--ink-dim)' }}>
        <p>
          Each image keeps a <strong style={{ color: 'var(--ink)' }}>version history</strong>. The first comment is your
          initial prompt and locks the foundation. Every following comment is a refinement that <em>queues a new render</em>
          on top of the previous version.
        </p>
        <p>
          <strong style={{ color: 'var(--ink)' }}>Comments carry context.</strong> When you send a refinement, the engine
          receives the system prompt, the image metadata, and the full chain of every previous comment in order — so “make
          it cooler” after “slow drift in the clouds” means cooler <em>and</em> drifting.
        </p>
        <p>
          Press <strong style={{ color: 'var(--ink)' }}>Send &amp; regenerate</strong> to confirm. We deduct one credit, show
          a loading shimmer, and you can keep editing the title and description in the meantime — those changes never affect
          the render.
        </p>
        <p>
          Click any version on the timeline to play it. Click <em>show model context</em> under a version to see the exact
          chained prompt that would be sent to the model. The most recent successful render becomes the image’s “current”
          loop.
        </p>
        <p className="telemetry pt-2" style={{ color: 'var(--ink-dim)' }}>
          BETA NOTE — generations are demo loops in this build. The pipeline is faked end-to-end on a 6 second timer, but
          the chained prompt is real and saved on every comment.
        </p>
      </div>
    </Modal>
  );
}
