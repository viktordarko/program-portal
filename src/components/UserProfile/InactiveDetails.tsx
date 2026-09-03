import { NeonContainer } from "../Reused/atoms";

const InactiveDetails = ({ deactivateReason }: { deactivateReason: string | undefined }) => {
  return (
    <NeonContainer>
      <p>You won&apos;t be able to access your programs with an inactive account.</p>
      {deactivateReason && <p>Reason: {deactivateReason}.</p>}
      <p>If you think this is a mistake, please contact us.</p>
    </NeonContainer>
  );
};

export default InactiveDetails;
