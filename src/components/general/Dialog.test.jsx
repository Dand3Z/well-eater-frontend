import { StrictMode } from 'react';
import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import Dialog from './Dialog.jsx';

function show(props) {
  const onClose = vi.fn();
  const view = (more) => <StrictMode><Dialog title="Usuń produkt" onClose={onClose} {...props} {...more}>
    <button>Usuń</button><button data-autofocus>Anuluj</button>
  </Dialog></StrictMode>;
  const { rerender } = render(view());
  return { onClose, dialog: screen.getByRole('dialog', { name: 'Usuń produkt' }), update: (more) => rerender(view(more)) };
}

function pressEscape(dialog) {
  const cancel = createEvent('cancel', dialog, { cancelable: true });
  fireEvent(dialog, cancel);
  return cancel;
}

it('starts from the marked element', () => {
  show();
  expect(screen.getByRole('button', { name: 'Anuluj' })).toHaveFocus();
});

it('asks its owner to close it after Escape, but not while locked', () => {
  const { dialog, onClose, update } = show({ locked: true });
  expect(pressEscape(dialog).defaultPrevented).toBe(true);
  expect(onClose).not.toHaveBeenCalled();
  expect(dialog).toHaveAttribute('open');

  update({ locked: false });
  expect(pressEscape(dialog).defaultPrevented).toBe(true);
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('stays open while locked, even if the browser closes it', () => {
  const { dialog, onClose, update } = show({ locked: true });
  dialog.close();
  expect(dialog).toHaveAttribute('open');
  expect(onClose).not.toHaveBeenCalled();

  update({ locked: false });
  dialog.close();
  expect(onClose).toHaveBeenCalledTimes(1);
});
