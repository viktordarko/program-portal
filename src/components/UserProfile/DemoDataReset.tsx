import { Button, NeonContainer } from "@/components/Reused/atoms";
import { useResetDemoData } from "@/hooks/useResetDemoData";

const DemoDataReset = () => {
  const { resetDemoData, isPending } = useResetDemoData();

  return (
    <NeonContainer borderless>
      <p>
        Notes, module progress and profile edits are kept in this browser under your demo identity.
        Resetting clears them and restores the seeded profile.
      </p>
      <div className="g-buttons-container">
        <Button withTheme type="button" onClick={() => resetDemoData()} disabled={isPending}>
          Reset demo data
        </Button>
      </div>
    </NeonContainer>
  );
};

export default DemoDataReset;
