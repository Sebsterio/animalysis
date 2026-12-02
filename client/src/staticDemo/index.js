import axios from "axios";
import { staticDemoAdapter, resetDb } from "./adapter";

// Run without a backend, unless built with REACT_APP_STATIC_DEMO=false
export const IS_STATIC_DEMO = import.meta.env.REACT_APP_STATIC_DEMO !== "false";

if (IS_STATIC_DEMO) axios.defaults.adapter = staticDemoAdapter;

export const resetStaticDemo = resetDb;
