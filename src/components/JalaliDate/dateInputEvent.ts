/**
 * What date fields report on change and blur: the parts of a native date input's event that
 * callers read. A real `ChangeEvent<HTMLInputElement>` fits it, so in languages that keep the
 * native input the browser's event passes straight through.
 */
export interface DateInputTarget {
  name: string;
  value: string;
  validity: Pick<ValidityState, "badInput">;
}

export interface DateInputEvent {
  target: DateInputTarget;
  currentTarget: DateInputTarget;
}

export const createDateInputEvent = (target: DateInputTarget): DateInputEvent => ({
  target,
  currentTarget: target,
});
