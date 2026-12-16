import { hello } from "./index.css";

import getUser from "../../utils/getUser.tsx";
import {SpanCell} from "../../ui/SpanCell";

export function Hello() {
  const clientUser = getUser();
  return (
    <div className={hello}>
      <h5>Hello Noegest user: {clientUser}</h5>

      <SpanCell
        value={"mySpanCell" +
          ".value"}
        justify={"right"}
        nbDecimals={2}
        width={185}
      />

    </div>
  );
}

export default Hello
