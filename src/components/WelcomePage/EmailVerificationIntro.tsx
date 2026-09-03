import { Banner, NeonContainer, WelcomeDiv } from "@/components/Reused/atoms/";

const EmailVerificationIntro = ({
  name,
  imageSrc,
}: {
  name: string;
  imageSrc: string | undefined;
}) => {
  return (
    <>
      <WelcomeDiv id="email-verification">
        <h3 className="together">Just one more step!</h3>
      </WelcomeDiv>
      <NeonContainer borderless>
        <p>Once your e-mail has been verified, if you are part of &apos;{name}&apos;,</p>
        <p>you will be able to open your videos.</p>
        <NeonContainer>
          <p>To continue, check your inbox or spam folder for the verification email.</p>
        </NeonContainer>
        <p>Please refresh the page once you verify your email.</p>
        {imageSrc && (
          <Banner src={imageSrc} alt={`${name} banner image`} style={{ width: "70%" }} />
        )}
      </NeonContainer>
    </>
  );
};

export default EmailVerificationIntro;
