import { MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { Avatar, Tag, Typography } from 'antd';

import { getInitials, toTelHref } from '@/helpers';

import styles from './styles.module.css';
import type { CrewMemberItemPropsInterface } from './types';

/** A person in a crew: initials, role, skills and contacts. */
export const CrewMemberItem = (props: CrewMemberItemPropsInterface) => {
  const { member } = props;

  return (
    <li className={styles.member}>
      <Avatar
        size={40}
        className={styles.avatar}
        // The member's schedule colour from data: the ring around the initials.
        style={{ borderColor: member.color }}
        aria-hidden="true"
      >
        {getInitials(member.name)}
      </Avatar>
      <div className={styles.body}>
        <div className={styles.heading}>
          <Typography.Text strong className={styles.name}>
            {member.name}
          </Typography.Text>
          <Typography.Text type="secondary" className={styles.role}>
            {member.role}
          </Typography.Text>
        </div>
        {member.skills.length > 0 && (
          <ul className={styles.skills} aria-label={`Skills of ${member.name}`}>
            {member.skills.map((skill) => (
              <li key={skill}>
                <Tag variant="filled" className={styles.skill}>
                  {skill}
                </Tag>
              </li>
            ))}
          </ul>
        )}
        <div className={styles.contacts}>
          <a href={toTelHref(member.phone)} className={styles.contact}>
            <PhoneOutlined aria-hidden="true" />
            <span>{member.phone}</span>
          </a>
          <a href={`mailto:${member.email}`} className={styles.contact}>
            <MailOutlined aria-hidden="true" />
            <span className={styles.email} title={member.email}>
              {member.email}
            </span>
          </a>
        </div>
      </div>
    </li>
  );
};
