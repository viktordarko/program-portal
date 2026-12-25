import { useState } from "react";

import AlertComponent from "@/components/Reused/AlertComponent";
import { Button, NeonContainer } from "@/components/Reused/atoms";
import { useResetDemoData } from "@/hooks/useResetDemoData";

const DemoDataReset = ({ onReset }: { onReset: () => void }) => {
  const { resetDemoData, isPending } = useResetDemoData({ onReset });
  const [isAsking, setIsAsking] = useState(false);

  return (
    <NeonContainer borderless>
      <p>
        Your notes, what you have watched and your profile are kept in this browser and nowhere
        else. Resetting clears them.
      </p>
      <div>
        <Button
          withTheme
          type="button"
          // Not `disabled`: the dialog hands the focus back to this button as the reset starts.
          aria-disabled={isPending}
          onClick={() => {
            if (!isPending) setIsAsking(true);
          }}
        >
          Reset demo data
        </Button>
      </div>
      <AlertComponent
        openAlert={isAsking}
        setOpenAlert={setIsAsking}
        onConfirm={() => resetDemoData()}
        title="Reset the demo data?"
        content="Your notes, your watched films and your profile go back to how they started. They cannot be brought back."
        confirmation="Reset demo data"
      />
    </NeonContainer>
  );
};

export default DemoDataReset;
