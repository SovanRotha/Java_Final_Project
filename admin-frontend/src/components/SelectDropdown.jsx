import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Compact, minimal custom dropdown matching the CineBook dark (#101014 / #202027) & red (#E50914) theme.
 * Replaces oversized OS-native <select> popups on desktop and mobile.
 */
export default function SelectDropdown({
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  error = false,
  disabled = false,
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuStyle, setMenuStyle] = useState(null);

  const triggerRef = useRef(null);
  const listRef = useRef(null);

  const stringValue = value === undefined || value === null ? '' : String(value);
  const selectedIndex = options.findIndex((opt) => String(opt.value) === stringValue);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;
    const maxMenuH = 196; // compact ~5-6 visible options
    const spaceBelow = viewportH - rect.bottom;
    const openUpward = spaceBelow < maxMenuH + 12 && rect.top > spaceBelow;

    const width = Math.min(rect.width, viewportW - 16);
    const left = Math.max(8, Math.min(rect.left, viewportW - width - 8));

    setMenuStyle({
      position: 'fixed',
      left: `${left}px`,
      width: `${width}px`,
      ...(openUpward
        ? { bottom: `${viewportH - rect.top + 4}px` }
        : { top: `${rect.bottom + 4}px` }),
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }, [open, selectedIndex, options.length]);

  useEffect(() => {
    if (!open) return;

    // Scroll selected option into view inside compact menu
    if (listRef.current && selectedIndex >= 0) {
      const el = listRef.current.children[selectedIndex];
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'nearest' });
      }
    }

    const handlePointerDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        listRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDownCapture = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleScrollOrResize = (e) => {
      if (listRef.current && listRef.current.contains(e.target)) return;
      updatePosition();
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleKeyDownCapture, true);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDownCapture, true);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open, selectedIndex]);

  const selectAt = (idx) => {
    const opt = options[idx];
    if (!opt) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev + 1 < options.length ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : options.length - 1));
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (activeIndex >= 0) {
        selectAt(activeIndex);
      }
    } else if (e.key === 'Tab' && open) {
      setOpen(false);
    }
  };

  const borderCls = error
    ? 'border-red-500'
    : open
    ? 'border-[#E50914]'
    : 'border-white/[0.12] hover:border-white/25 focus-visible:border-[#E50914]';

  return (
    <div className="relative w-full">
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={handleTriggerKeyDown}
        className={`flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-[#101014] px-3 text-[13px] font-medium transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-50 ${borderCls}`}
      >
        <span className={`truncate ${selectedOption ? 'text-white' : 'text-zinc-500'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#E50914]' : ''
          }`}
        />
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={listRef}
            role="listbox"
            style={menuStyle}
            className="dropdown-scroll z-[70] max-h-48 overflow-y-auto rounded-lg border border-white/[0.12] bg-[#18181f] p-1 shadow-md"
          >
            {options.length === 0 ? (
              <div className="px-2.5 py-2 text-xs text-zinc-500">No options available</div>
            ) : (
              options.map((opt, idx) => {
                const isSelected = idx === selectedIndex;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectAt(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                      isSelected
                        ? 'bg-[#E50914]/15 font-semibold text-white'
                        : isActive
                        ? 'bg-white/[0.06] text-white'
                        : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#E50914]" />}
                  </button>
                );
              })
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
