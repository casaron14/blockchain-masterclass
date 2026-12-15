import { defaultEventConfig } from '@/lib/eventConfig';

export const metadata = {
  title: 'Host check-in',
  description: `Scan attendee tickets for the ${defaultEventConfig.name} event.`,
};

export default function HostLayout({ children }) {
  return (
    <div className="admin-shell host-shell">
      <header className="admin-masthead">
        <div className="admin-masthead__inner">
          <div className="admin-masthead__brand">
            <span className="admin-masthead__institution">DienAcademy</span>
            <span className="admin-masthead__title">{defaultEventConfig.name}</span>
            <span className="admin-masthead__suffix">Host check-in</span>
          </div>
        </div>
      </header>

      <div className="admin-container">{children}</div>
    </div>
  );
}
