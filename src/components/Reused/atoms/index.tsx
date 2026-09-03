import Banner from "./Banner";
import Button from "./Button";
import NeonContainer from "./NeonContainer";
import NoContentContainer from "./NoContentContainer";
import StyledLink from "./StyledLink";
import WelcomeDiv from "./WelcomeDiv";

// StyledTextArea is deliberately NOT re-exported here. It is the barrel's only MUI
// dependency, and 26 files import Button/NeonContainer/etc. from this file — several of
// them on the eager landing path — so re-exporting it pulled MUI's ~450 KB into the
// initial bundle for every visitor. Its one consumer imports it directly.
export { Banner, Button, NeonContainer, NoContentContainer, StyledLink, WelcomeDiv };
