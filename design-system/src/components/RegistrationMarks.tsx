/** Decorative crop and registration marks for a positioned composition. */
export function RegistrationMarks() {
  return (
    <span className="registration-marks" aria-hidden="true">
      <span className="registration-marks__crop" />
      <span className="registration-marks__crop" />
      <span className="registration-marks__crop" />
      <span className="registration-marks__crop" />
      <span className="registration-marks__target" />
    </span>
  );
}
