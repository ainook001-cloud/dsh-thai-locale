// หาโฟลเดอร์ node_modules ของเอนจิ้น DSH ที่ติดตั้งอยู่ โดยไม่ตรึงชื่อแพ็กเกจแอป
// (ชื่อแพ็กเกจเปลี่ยนได้ เช่น com.dsh.android → com.dsh.mybuild)
import fs from 'node:fs';
import path from 'node:path';

export function findEngine() {
  const cands = [];
  if (process.env.DSH_ENGINE_NODE_MODULES) cands.push(process.env.DSH_ENGINE_NODE_MODULES);
  if (process.env.DSH_HOME) cands.push(path.resolve(process.env.DSH_HOME, '..', '..', 'engine', 'node_modules'));
  if (process.env.DSH_INSTALL_DIR) cands.push(path.resolve(process.env.DSH_INSTALL_DIR, '..', '..', 'node_modules'));
  cands.push('/data/user/0/com.dsh.android/files/engine/node_modules');
  return cands.find((p) => fs.existsSync(p)) ?? cands[0];
}
