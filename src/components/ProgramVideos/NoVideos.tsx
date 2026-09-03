import { NoContentContainer, StyledLink } from "../Reused/atoms";

const NoVideos = () => {
  return (
    <NoContentContainer>
      <p>
        It looks like there are still no videos for this program, programs that aired recently could
        take up to 24 hours to show up.
      </p>
      <p>
        If there are any issues you can
        <StyledLink to={"/contact"}> contact us here</StyledLink>.
      </p>
    </NoContentContainer>
  );
};

export default NoVideos;
