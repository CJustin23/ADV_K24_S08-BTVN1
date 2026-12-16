export const MIN_MINUTES = 15;
export const MAX_MINUTES = 120;

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export function checkDuration(startTime, endTime) {
  const length = toMinutes(endTime) - toMinutes(startTime);
  if (length < MIN_MINUTES) return 'Mỗi lịch cần dài ít nhất 15 phút';
  if (length > MAX_MINUTES) return 'Mỗi lịch dài tối đa 2 giờ';
  return null;
}
