import { GetAccessTokenSilently } from "@/utilities/auth";

import { ModulesStatus } from "../interfaces";

/** Adds what the hook supplies itself, which is never the caller's to pass. */
export type Authenticated<TInput> = TInput & {
  programId: string;
  getAccessTokenSilently: GetAccessTokenSilently;
};

export type PatchModulesStatusProps = {
  programId: string;
  modulesStatus: ModulesStatus;
  getAccessTokenSilently: GetAccessTokenSilently;
};
