import { Link } from "react-router-dom";

import { NoContentContainer } from "../Reused/atoms";

const NoPrograms = () => (
  <NoContentContainer>
    <p>You do not hold a pass or a ticket yet. Whatever you are given shows up here.</p>
    <p>
      <Link to="/memberships">See what each pass opens</Link>
    </p>
  </NoContentContainer>
);

export default NoPrograms;
