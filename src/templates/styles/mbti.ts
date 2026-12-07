/**
 * MBTI 选择器样式
 */

export function getMBTIStyles(): string {
  return `
/* MBTI Modal */
#mbtiModal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  padding: 20px;
}

.mbti-modal-content {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  max-width: 640px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.mbti-modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mbti-modal-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.mbti-modal-close {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 24px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: var(--transition-fast);
}

.mbti-modal-close:hover {
  color: var(--text-primary);
  background: var(--bg-tertiary);
}

.mbti-modal-body {
  padding: 16px 20px 20px;
  overflow-y: auto;
  flex: 1;
}

/* MBTI Category */
.mbti-category {
  margin-bottom: 16px;
}

.mbti-category:last-child {
  margin-bottom: 0;
}

.mbti-category-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.mbti-category-icon {
  font-size: 16px;
}

.mbti-category-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.mbti-category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

/* MBTI Card */
.mbti-card {
  background: var(--bg-tertiary);
  border: 2px solid var(--border-color);
  border-radius: 10px;
  padding: 12px 8px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  transition: var(--transition-normal);
}

.mbti-card:hover {
  border-color: var(--primary);
  transform: translateY(-1px);
}

.mbti-card.selected {
  border-color: var(--primary);
  background: var(--bg-card);
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

.mbti-card-emoji {
  font-size: 24px;
  line-height: 1;
}

.mbti-card-type {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.mbti-card-name {
  font-size: 10px;
  color: var(--text-secondary);
}

/* MBTI Traits */
.mbti-traits {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}

.mbti-trait {
  font-size: 9px;
  padding: 2px 6px;
  background: var(--bg-card);
  border-radius: 4px;
  color: var(--text-muted);
}

/* Form MBTI Select */
.form-mbti-select {
  margin-top: 8px;
}

.form-mbti-selected {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: var(--transition-fast);
}

.form-mbti-selected:hover {
  border-color: var(--primary);
}

.form-mbti-selected .emoji {
  font-size: 20px;
}

.form-mbti-selected .info {
  flex: 1;
}

.form-mbti-selected .type {
  font-weight: 600;
  color: var(--text-primary);
}

.form-mbti-selected .name {
  font-size: 12px;
  color: var(--text-secondary);
}

/* Session Header MBTI Badge */
.session-mbti-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: var(--bg-tertiary);
  border-radius: 16px;
  font-size: 12px;
  margin-left: 8px;
}

.session-mbti-badge .emoji {
  font-size: 14px;
}

/* Responsive */
@media (max-width: 640px) {
  .mbti-category-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .mbti-modal-content {
    max-height: 80vh;
  }
}

/* Light Theme Overrides */
.theme-light .mbti-modal-content {
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}

.theme-light #mbtiModal {
  background: rgba(0, 0, 0, 0.4);
}
`;
}