import Button from "./Button";
import NeonContainer from "./NeonContainer";
import NoContentContainer from "./NoContentContainer";
import WoodTitle from "./WoodTitle";

// StyledTextArea is deliberately NOT re-exported here. It is the barrel's only MUI
// dependency, and many files import Button/NeonContainer/etc. from this file — several of
// them on the eager landing path — so re-exporting it pulled MUI's ~450 KB into the
// initial bundle for every visitor. Its one consumer imports it directly.
export { Button, NeonContainer, NoContentContainer, WoodTitle };
