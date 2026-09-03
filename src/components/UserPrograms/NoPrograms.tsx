import { NoContentContainer, StyledLink } from "../Reused/atoms";

const NoPrograms = () => {
  return (
    <NoContentContainer>
      <p>
        It looks like you dont have any available programs to watch, if they just aired or if you
        just bought it, they could take up to 24 hours to show up.
      </p>
      <p>
        If there are any issues you can
        <StyledLink to="/contact"> contact us here</StyledLink>
      </p>
    </NoContentContainer>
  );
};

export default NoPrograms;
