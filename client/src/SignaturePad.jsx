import { useEffect, useRef } from 'react';

export default function SignaturePad({ value, onChange }) {
  const ref = useRef();
  const drawing = useRef(false);
  const ctx = () => ref.current.getContext('2d');

  useEffect(() => {
    if (!value) return;
    const img = new Image();
    img.onload = () => ctx().drawImage(img, 0, 0, ref.current.width, ref.current.height);
    img.src = value;
  }, []); // draws the saved signature once; later changes come from the pad itself

  const pos = (e) => {
    const c = ref.current, r = c.getBoundingClientRect();
    return [(e.clientX - r.left) * (c.width / r.width), (e.clientY - r.top) * (c.height / r.height)];
  };
  const down = (e) => {
    drawing.current = true;
    ref.current.setPointerCapture(e.pointerId);
    ctx().beginPath();
    ctx().moveTo(...pos(e));
  };
  const move = (e) => {
    if (!drawing.current) return;
    const x = ctx();
    x.lineWidth = 3; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#1f3a5f';
    x.lineTo(...pos(e));
    x.stroke();
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    onChange(ref.current.toDataURL('image/png'));
  };
  const clear = () => { ctx().clearRect(0, 0, ref.current.width, ref.current.height); onChange(''); };

  function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const c = ref.current, s = Math.min(c.width / img.width, c.height / img.height);
      const w = img.width * s, h = img.height * s;
      ctx().clearRect(0, 0, c.width, c.height);
      ctx().drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
      onChange(c.toDataURL('image/png'));
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
    e.target.value = '';
  }

  return (
    <div className="pad">
      <canvas ref={ref} width={600} height={200} aria-label="Signature drawing area"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <div className="acts">
        <button type="button" onClick={clear}>Clear</button>
        <label className="btn">Upload image<input type="file" accept="image/*" hidden onChange={upload} /></label>
      </div>
      <p className="muted">Draw with a mouse, finger or stylus, or upload a photo of your signature on white paper.</p>
    </div>
  );
}
