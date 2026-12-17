import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ContactForm from '../../pages/ContactForm';
import { contactService } from '../../services/contactService';
import { organizationService } from '../../services/organizationService';

vi.mock('../../services/contactService', () => ({
  contactService: { create: vi.fn() },
}));

vi.mock('../../services/organizationService', () => ({
  organizationService: { getAll: vi.fn().mockResolvedValue([]) },
}));

const contact = {
  id: 'contact-1',
  firstName: 'Camille',
  lastName: 'Martin',
  email: 'camille@example.test',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function submitContact() {
  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/contacts/new']}>
        <Routes>
          <Route path="/contacts/new" element={<ContactForm />} />
          <Route path="/contacts" element={<h1>Contacts list</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: contact.firstName } });
  fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: contact.lastName } });
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: contact.email } });
  fireEvent.click(screen.getByRole('button', { name: /create contact/i }));
}

afterEach(() => {
  cleanup();
  vi.mocked(contactService.create).mockReset();
  vi.mocked(organizationService.getAll).mockClear();
});

describe('Contact form', () => {
  it('submits the entered contact and returns to the list', async () => {
    vi.mocked(contactService.create).mockResolvedValue(contact);
    submitContact();

    expect(await screen.findByRole('heading', { name: 'Contacts list' })).toBeDefined();
    expect(contactService.create).toHaveBeenCalledWith(
      expect.objectContaining({
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email,
      }),
    );
  });

  it('displays an actionable error when the API rejects the submission', async () => {
    vi.mocked(contactService.create).mockRejectedValue(new Error('Save failed'));
    submitContact();

    expect(await screen.findByText('Failed to save contact. Please try again.')).toBeDefined();
    expect(screen.getByRole('heading', { name: 'Add Contact' })).toBeDefined();
  });
});
