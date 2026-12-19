import React, { useState, useEffect } from 'react';
import { AlertTriangle } from './icons.js';

// Komponen Animasi Roll Text untuk Angka Statistik
export function AnimatedRollNumber({ value, formatter = (v) => v, duration = 900 }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const endValue = Number(value) || 0;
    let frameId;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease-out cubic agar efek roll melambat halus di akhir
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * endValue));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return <span className="tabular-nums">{formatter(displayValue)}</span>;
}

export class ModuleErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error(`[BEM STIT] Modul ${this.props.label || ''} gagal dirender:`, error, info); }
  render() {
    if (this.state.error) {
      return (
        <div className="bg-white border border-rose-200 rounded-2xl p-6 text-slate-800">
          <div className="flex items-center gap-2 text-rose-700 font-bold"><AlertTriangle className="w-5 h-5" /> Modul tidak berhasil dimuat</div>
          <p className="text-sm font-semibold mt-2">{this.props.label || 'Halaman aplikasi'}</p>
          <p className="text-xs text-slate-600 mt-1">{String(this.state.error.message || this.state.error)}</p>
          <button type="button" onClick={() => this.setState({ error: null })} className="mt-4 px-4 py-2 rounded-lg bg-[#03224A] text-white text-xs font-bold">Coba muat ulang modul</button>
        </div>
      );
    }
    return this.props.children;
  }
}
