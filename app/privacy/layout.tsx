export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <section className="container page" style={{ paddingTop: 0 }}>
        <article className="panel" style={{ maxWidth: 840 }}>
          <h2>Microphone and speech (added 26 December 2026)</h2>
          <p>
            Gratux asks for the microphone permission only for the <code>termux-microphone-record</code> terminal
            command. Recording starts only when that command is run, by you or by a script you run. The audio is saved
            to a file on your device and Gratux does not upload it. You can turn the permission off at any time in
            Android settings.
          </p>
          <p>
            <code>termux-speech-to-text</code> opens the speech recognition app installed on your device. That app
            processes your voice under its own privacy policy and returns the text to the terminal.
          </p>
        </article>
      </section>
    </>
  );
}
