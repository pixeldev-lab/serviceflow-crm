export interface WorkspaceValueInterface<ValueType> {
  workspaceKey: string | null;
  value: ValueType | null;
}

export type SetWorkspaceValueType<ValueType> = (value: ValueType | null) => void;

export type WorkspaceStateType<ValueType> = [
  value: ValueType | null,
  setValue: SetWorkspaceValueType<ValueType>,
];
