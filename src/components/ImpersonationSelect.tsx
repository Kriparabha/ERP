'use client';

import { useRouter } from 'next/navigation';

interface StudentItem {
  id: string;
  name: string;
}

interface ImpersonationSelectProps {
  allStudents: StudentItem[];
  currentId: string;
}

export default function ImpersonationSelect({ allStudents, currentId }: ImpersonationSelectProps) {
  const router = useRouter();

  return (
    <select
      className="input-control"
      style={{
        padding: '6px 36px 6px 12px',
        fontSize: '0.85rem',
        borderRadius: '8px',
        background: 'rgba(0,0,0,0.5)',
        borderColor: 'rgba(255,255,255,0.08)',
        minWidth: '200px',
        cursor: 'pointer',
      }}
      value={currentId}
      onChange={(e) => {
        router.push(`/student?id=${encodeURIComponent(e.target.value)}`);
      }}
    >
      {allStudents.map((st) => (
        <option key={st.id} value={st.id}>
          {st.name} ({st.id})
        </option>
      ))}
    </select>
  );
}
