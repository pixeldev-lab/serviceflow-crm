import {
  ChartDrawing,
  ChecklistDrawing,
  ClientsDrawing,
  InvoicesDrawing,
  JobsDrawing,
  NotFoundDrawing,
  PhotosDrawing,
  ScheduleDrawing,
  SearchDrawing,
  ServicesDrawing,
  TeamDrawing,
  WelcomeDrawing,
} from './components';
import type { IllustrationDefinitionInterface, IllustrationNameType } from './types';

const SPOT_VIEW_BOX = '0 0 160 120';

export const ILLUSTRATIONS: Record<IllustrationNameType, IllustrationDefinitionInterface> = {
  jobs: { Drawing: JobsDrawing, viewBox: SPOT_VIEW_BOX },
  clients: { Drawing: ClientsDrawing, viewBox: SPOT_VIEW_BOX },
  invoices: { Drawing: InvoicesDrawing, viewBox: SPOT_VIEW_BOX },
  schedule: { Drawing: ScheduleDrawing, viewBox: SPOT_VIEW_BOX },
  search: { Drawing: SearchDrawing, viewBox: SPOT_VIEW_BOX },
  chart: { Drawing: ChartDrawing, viewBox: SPOT_VIEW_BOX },
  checklist: { Drawing: ChecklistDrawing, viewBox: SPOT_VIEW_BOX },
  photos: { Drawing: PhotosDrawing, viewBox: SPOT_VIEW_BOX },
  team: { Drawing: TeamDrawing, viewBox: SPOT_VIEW_BOX },
  services: { Drawing: ServicesDrawing, viewBox: SPOT_VIEW_BOX },
  'not-found': { Drawing: NotFoundDrawing, viewBox: SPOT_VIEW_BOX },
  welcome: { Drawing: WelcomeDrawing, viewBox: '0 0 320 150' },
};
