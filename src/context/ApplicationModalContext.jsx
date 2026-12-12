import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

const ApplicationModalContext = createContext(null);

export function ApplicationModalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [sourceCta, setSourceCta] = useState('');
  const triggerRef = useRef(null);

  const openModal = useCallback((ctaLabel = '') => {
    triggerRef.current = document.activeElement;
    setSourceCta(ctaLabel);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => {
      if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
        triggerRef.current.focus();
      }
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeModal]);

  return (
    <ApplicationModalContext.Provider
      value={{ isOpen, sourceCta, openModal, closeModal }}
    >
      {children}
    </ApplicationModalContext.Provider>
  );
}

export function useApplicationModal() {
  return useContext(ApplicationModalContext);
}
