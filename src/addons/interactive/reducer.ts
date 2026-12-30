import jsonata from "jsonata";
import { registerInteractiveHelpers } from "./helpers";

/** Réducteur JSONata compilé, avec les aides du store et sans hasard ni horloge cachés. */
export function compileReducer(src: string): ReturnType<typeof jsonata> {
  const expr = jsonata(src);
  registerInteractiveHelpers(expr);
  const refuse = (name: string, hint: string) =>
    expr.assign(name, () => {
      throw new Error(`$${name} interdit dans un reducer (utiliser ${hint})`);
    });
  refuse("random", "$rand");
  refuse("now", "$action.t");
  refuse("shuffle", "$shuffled(liste, graine)");
  return expr;
}
