import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { CustomRoomType } from '../types/hestia';
import { CUSTOM_ROOM_TEMPLATES } from '../utils/hestiaEngine';

interface AddRoomModalProps {
  open: boolean;
  onClose: () => void;
  onAddRoom: (name: string, type: CustomRoomType) => void;
}

const ROOM_TYPES: Array<{ id: CustomRoomType; label: string }> = [
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'bathroom', label: 'Bathroom (No Cam)' },
  { id: 'living', label: 'Living / Dining' },
  { id: 'study', label: 'Office / Study' },
  { id: 'kitchen', label: 'Kitchen / Pantry' },
  { id: 'utility', label: 'Laundry / Garage' },
];

export function AddRoomModal({ open, onClose, onAddRoom }: AddRoomModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<CustomRoomType>('bedroom');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const submit = (roomName: string, roomType: CustomRoomType) => {
    const clean = roomName.trim();
    if (!clean) {
      setError('Enter a room name first.');
      return;
    }
    setError(null);
    onAddRoom(clean, roomType);
    setName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/45 px-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-room-title"
        className="w-full max-w-lg rounded-2xl bg-ivory border border-stone-border shadow-[0_24px_60px_-16px_rgba(31,36,33,0.4)] p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="add-room-title"
              className="text-[19px] font-bold tracking-tight text-charcoal-ink"
            >
              Add Room to Panel
            </h2>
            <p className="text-[12px] text-taupe mt-0.5">
              Expand your wall console for any size home — saved locally on device.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add room dialog"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-soft border border-stone-border text-charcoal-ink hover:bg-[#DFD9CE] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick 1-Tap Templates */}
        <div className="mt-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-taupe mb-2">
            Quick Templates
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {CUSTOM_ROOM_TEMPLATES.map((tpl) => (
              <button
                key={tpl.name}
                type="button"
                onClick={() => submit(tpl.name, tpl.type)}
                className="flex flex-col items-start rounded-xl bg-stone-soft/80 border border-stone-border px-2.5 py-2 text-left hover:border-cobalt hover:bg-[#EBF0FA] transition-colors cursor-pointer"
              >
                <span className="text-[12px] font-bold text-charcoal-ink leading-tight">
                  {tpl.name}
                </span>
                <span className="mt-0.5 text-[9.5px] text-taupe leading-snug">
                  {tpl.hint}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Name Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(name, type);
          }}
          className="mt-4 space-y-3 border-t border-stone-border/70 pt-4"
        >
          <div>
            <label
              htmlFor="custom-room-name"
              className="block text-[11.5px] font-bold text-charcoal-ink mb-1"
            >
              Custom Room Name
            </label>
            <input
              id="custom-room-name"
              type="text"
              maxLength={26}
              placeholder="e.g., Dining Room, Guest Bath, Playroom"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-xl bg-white border border-stone-border px-3.5 py-2 text-[13px] text-charcoal-ink placeholder:text-taupe/70 outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/20"
            />
            {error && (
              <p className="mt-1 text-[11px] font-semibold text-red-alert" role="alert">
                {error}
              </p>
            )}
          </div>

          <div>
            <div className="block text-[11.5px] font-bold text-charcoal-ink mb-1.5">
              Room Profile & Sensors
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ROOM_TYPES.map((opt) => {
                const active = type === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setType(opt.id)}
                    aria-pressed={active}
                    className={`rounded-full px-3 py-1 text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-stone-soft text-charcoal-ink border-stone-border hover:bg-[#DFD9CE]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-stone-soft border border-stone-border px-4 py-2 text-[12px] font-semibold text-charcoal-ink hover:bg-[#DFD9CE] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-4 py-2 text-[12px] font-bold text-white hover:bg-cobalt-dark shadow-[0_2px_8px_rgba(43,89,195,0.3)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Room</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
