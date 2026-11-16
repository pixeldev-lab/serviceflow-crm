import { CalendarOutlined, FileDoneOutlined, SearchOutlined } from '@ant-design/icons';

export const SUGGESTED_FLOWS = [
  {
    key: 'schedule',
    icon: CalendarOutlined,
    text: 'Create a job, assign a crew and find it on the schedule.',
  },
  {
    key: 'invoice',
    icon: FileDoneOutlined,
    text: 'Complete a job, invoice it and mark the invoice as paid.',
  },
  {
    key: 'clients',
    icon: SearchOutlined,
    text: 'Look up a client to see their properties, history and lifetime value.',
  },
];
