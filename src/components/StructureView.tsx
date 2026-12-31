import { motion } from 'framer-motion';
type Props = { values: (string | number)[]; processed?: string[]; label?: string };
export function StructureView({ values, processed = [], label = 'DATA STRUCTURE' }: Props) {
  return <div className="structure-wrap">
    <div className="structure-label">{label}<span>{values.length} ELEMENTS</span></div>
    <div className="structure-track">
      {values.length ? values.map((value, index) => <motion.div layout key={index} className="data-node" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}><small>{index === 0 ? 'HEAD' : `NODE ${index + 1}`}</small><strong>{value}</strong><i>{index === values.length - 1 ? 'TAIL' : 'NEXT →'}</i></motion.div>) : <div className="empty-state">Không còn phần tử trong cấu trúc.</div>}
    </div>
    {processed.length > 0 && <div className="processed"><span>OUTPUT / PROCESSED</span>{processed.map((value, index) => <b key={index}>{value}</b>)}</div>}
  </div>;
}
