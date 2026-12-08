import logo from '../assets/rayan-tech-logo.jpg';

export function RmsMark() {
  return <span className="rms-mark" dir="ltr">RMS</span>;
}

export function CompanyLogo({ className }: { className?: string }) {
  return <img src={logo} className={className} width={60} height={60} alt="Rayan Tech Solutions" />;
}

export function RmsBrand() {
  return (
    <span className="rms-brand" dir="ltr">
      <CompanyLogo className="rms-company-logo" />
      <RmsMark />
    </span>
  );
}
