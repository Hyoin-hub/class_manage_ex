(function (CE) {
const {
  executeTransfer,
  formatCurrency,
  formatDateTime,
  generateId,
  resetState,
  saveState,
  parseSpreadsheetFile,
  downloadCsvTemplate,
  computeStudentReport,
} = CE.store;
const { getQuizOptions, syncAutoMorningQuiz } = CE.quizBank;

const PERMISSION_LABELS = {
  NONE: '일반 역할',
  BANKER: '은행원 (예금·잔액 조회)',
  STORE_MANAGER: '장터 매니저 (쿠폰 사용 처리)',
  TAX_OFFICER: '세무서장 (세금·국고 현황)',
};

function renderTeacherView(container, ctx) {
  const { state, tab, showToast, rerender, openModal, closeModal } = ctx;
  const unit = state.settings.currencyUnit;

  if (tab === 'dashboard') {
    renderDashboard();
  } else if (tab === 'roles') {
    renderRolesAndPayroll();
  } else if (tab === 'tax') {
    renderTaxAndBank();
  } else if (tab === 'store') {
    renderStoreAndStocks();
  } else if (tab === 'quiz') {
    renderMorningQuiz();
  } else if (tab === 'reports') {
    renderReports();
  } else if (tab === 'settings') {
    renderSettings();
  }

  function renderDashboard() {
    const totalSupply = state.students.reduce((sum, s) => sum + s.balance, 0);
    const unusedCoupons = state.coupons.filter((c) => c.status === 'UNUSED').length;

    container.innerHTML = `
      <div class="grid grid-4 mb-16">
        <div class="card">
          <div class="stat-label">시중 총 통화량</div>
          <div class="stat-value">${formatCurrency(totalSupply, unit)}</div>
          <div class="stat-sub">학생 ${state.students.length}명 보유 현금 합계</div>
        </div>
        <div class="card">
          <div class="stat-label">국고 (학급 금고)</div>
          <div class="stat-value text-emerald">${formatCurrency(state.settings.treasuryBalance, unit)}</div>
          <div class="stat-sub">세금·상점 수입 누적</div>
        </div>
        <div class="card">
          <div class="stat-label">다음 월급일</div>
          <div class="stat-value">${state.settings.nextPayday}</div>
          <div class="stat-sub">소득세율 ${state.settings.incomeTaxRate}% 적용</div>
        </div>
        <div class="card">
          <div class="stat-label">미사용 상점 쿠폰</div>
          <div class="stat-value">${unusedCoupons}개</div>
          <div class="stat-sub">상점·투자 관리에서 사용 처리</div>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">⚡ 빠른 상벌금 · 일괄 지급/차감</h3>
          </div>
          <div class="form-group">
            <label class="form-label">대상 학생 선택 (<button type="button" class="btn btn-sm btn-outline" id="btn-select-all-stu">전체 선택/해제</button>)</label>
            <div id="quick-stu-list" style="display:flex; flex-wrap:wrap; gap:6px; max-height:150px; overflow-y:auto; padding:8px; border:1px solid var(--border); border-radius:9px;">
              ${state.students
                .slice()
                .sort((a, b) => a.number - b.number)
                .map(
                  (s) => `
                  <label style="display:inline-flex; align-items:center; gap:4px; padding:4px 8px; border-radius:6px; background:var(--surface-alt); font-size:12px; cursor:pointer;">
                    <input type="checkbox" class="quick-stu-cb" value="${s.id}" />
                    ${s.number}번 ${s.name}
                  </label>`
                )
                .join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" style="display:flex; align-items:center; justify-content:space-between;">
              <span>프리셋 바로 적용</span>
              <button type="button" class="btn btn-sm btn-outline" id="btn-manage-presets">⚙️ 프리셋 추가/수정/삭제</button>
            </label>
            <div class="flex-row">
              ${state.rulePresets
                .map(
                  (p) => `
                <button type="button" class="btn btn-sm ${p.kind === 'REWARD' ? 'btn-emerald' : 'btn-rose'} preset-btn" data-id="${p.id}">
                  ${p.label} (${p.kind === 'REWARD' ? '+' : '-'}${p.amount})
                </button>`
                )
                .join('')}
            </div>
          </div>

          <form id="quick-custom-form" class="mt-12" style="border-top:1px solid var(--border); padding-top:12px;">
            <div class="grid grid-3" style="gap:8px;">
              <select class="select" name="kind">
                <option value="REWARD">보상 지급 (+)</option>
                <option value="PENALTY">벌금 차감 (-)</option>
              </select>
              <input class="input" type="number" name="amount" placeholder="금액" min="1" required />
              <input class="input" type="text" name="reason" placeholder="사유 입력" required />
            </div>
            <button class="btn btn-primary mt-12" type="submit" style="width:100%;">선택 학생에게 적용하기</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📒 최근 거래 내역 (원장)</h3>
          </div>
          <div class="table-wrap" style="max-height:340px; overflow-y:auto;">
            <table>
              <thead>
                <tr>
                  <th>일시</th>
                  <th>보낸 이 → 받는 이</th>
                  <th>사유</th>
                  <th class="text-right">금액</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                ${state.transactions.slice(0, 15).map((tx) => `
                  <tr style="${tx.cancelled ? 'opacity:0.45; text-decoration:line-through;' : ''}">
                    <td>${formatDateTime(tx.createdAt)}</td>
                    <td>${tx.fromName} → ${tx.toName}</td>
                    <td>${tx.reason}</td>
                    <td class="text-right">${formatCurrency(tx.amount, unit)}</td>
                    <td>
                      ${
                        tx.cancelled
                          ? '<span class="badge badge-gray">취소됨</span>'
                          : `<button class="btn btn-sm btn-outline cancel-tx-btn" data-id="${tx.id}">정정취소</button>`
                      }
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#btn-select-all-stu').onclick = () => {
      const cbs = [...container.querySelectorAll('.quick-stu-cb')];
      const allChecked = cbs.every((c) => c.checked);
      cbs.forEach((c) => (c.checked = !allChecked));
    };

    const applyBulk = (kind, amount, reason) => {
      const selected = [...container.querySelectorAll('.quick-stu-cb:checked')].map((c) => c.value);
      if (selected.length === 0) {
        showToast('대상 학생을 1명 이상 선택해주세요.', 'error');
        return;
      }
      let success = 0;
      for (const sid of selected) {
        try {
          executeTransfer(state, {
            type: kind,
            fromId: kind === 'REWARD' ? 'TREASURY' : sid,
            toId: kind === 'REWARD' ? sid : 'TREASURY',
            amount,
            reason,
            allowNegative: kind === 'PENALTY',
          });
          success++;
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
      if (success > 0) {
        showToast(`${success}명에게 "${reason}" 처리 완료!`, 'success');
        rerender();
      }
    };

    container.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.onclick = () => {
        const preset = state.rulePresets.find((p) => p.id === btn.dataset.id);
        if (preset) applyBulk(preset.kind, preset.amount, preset.label);
      };
    });

    container.querySelector('#btn-manage-presets').onclick = () => {
      const drawPresetModal = () => {
        openModal('상벌금 프리셋 관리', `
          <div style="max-height:240px; overflow-y:auto; margin-bottom:14px;">
            ${
              state.rulePresets.length === 0
                ? '<p class="text-muted" style="font-size:13px;">등록된 프리셋이 없습니다.</p>'
                : state.rulePresets
                    .map(
                      (p) => `
                  <form class="edit-preset-form flex-row" data-id="${p.id}" style="margin-bottom:8px; gap:6px;">
                    <select class="select" name="kind" style="width:95px; padding:6px;">
                      <option value="REWARD" ${p.kind === 'REWARD' ? 'selected' : ''}>보상(+)</option>
                      <option value="PENALTY" ${p.kind === 'PENALTY' ? 'selected' : ''}>벌금(-)</option>
                    </select>
                    <input class="input" name="label" value="${p.label}" style="flex:1; padding:6px 8px;" required />
                    <input class="input" type="number" name="amount" value="${p.amount}" min="1" style="width:80px; padding:6px 8px;" required />
                    <button class="btn btn-sm btn-primary" type="submit">저장</button>
                    <button class="btn btn-sm btn-rose del-preset-btn" type="button" data-id="${p.id}">삭제</button>
                  </form>`
                    )
                    .join('')
            }
          </div>
          <form id="add-preset-form" style="border-top:1px solid var(--border); padding-top:12px;">
            <label class="form-label">새 프리셋 추가</label>
            <div class="grid grid-3" style="gap:8px; margin-bottom:8px;">
              <select class="select" name="kind">
                <option value="REWARD">보상 (+)</option>
                <option value="PENALTY">벌금 (-)</option>
              </select>
              <input class="input" name="label" placeholder="항목명" required />
              <input class="input" type="number" name="amount" placeholder="금액" min="1" required />
            </div>
            <button class="btn btn-emerald" type="submit" style="width:100%;">+ 프리셋 추가</button>
          </form>
        `);

        document.querySelectorAll('.edit-preset-form').forEach((form) => {
          form.onsubmit = (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const p = state.rulePresets.find((x) => x.id === form.dataset.id);
            if (p) {
              p.kind = fd.get('kind');
              p.label = fd.get('label').trim();
              p.amount = Number(fd.get('amount'));
              saveState(state);
              showToast('프리셋이 수정되었습니다.', 'success');
              rerender();
              drawPresetModal();
            }
          };
        });

        document.querySelectorAll('.del-preset-btn').forEach((btn) => {
          btn.onclick = () => {
            state.rulePresets = state.rulePresets.filter((x) => x.id !== btn.dataset.id);
            saveState(state);
            showToast('프리셋이 삭제되었습니다.');
            rerender();
            drawPresetModal();
          };
        });

        document.querySelector('#add-preset-form').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          state.rulePresets.push({
            id: generateId('rule'),
            kind: fd.get('kind'),
            label: fd.get('label').trim(),
            amount: Number(fd.get('amount')),
          });
          saveState(state);
          showToast('새 프리셋이 추가되었습니다.', 'success');
          rerender();
          drawPresetModal();
        };
      };

      drawPresetModal();
    };

    container.querySelector('#quick-custom-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      applyBulk(fd.get('kind'), Number(fd.get('amount')), fd.get('reason').trim());
    };

    container.querySelectorAll('.cancel-tx-btn').forEach((btn) => {
      btn.onclick = () => {
        const tx = state.transactions.find((t) => t.id === btn.dataset.id);
        if (!tx || tx.cancelled) return;
        try {
          executeTransfer(state, {
            type: 'REFUND',
            fromId: tx.toId,
            toId: tx.fromId,
            amount: tx.amount,
            reason: `[정정취소] ${tx.reason}`,
            allowNegative: true,
          });
          tx.cancelled = true;
          saveState(state);
          showToast('거래가 정정 취소(역분개)되었습니다.', 'success');
          rerender();
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    });
  }

  function renderRolesAndPayroll() {
    const taxRate = state.settings.incomeTaxRate;

    const previewPayroll = (s) => {
      const role = state.roles.find((r) => r.id === s.roleId);
      const base = role ? role.salary : 0;
      const gross = Math.max(0, base + (s.bonus || 0) - (s.penalty || 0));
      const tax = Math.floor((gross * taxRate) / 100);
      const net = gross - tax;
      return { roleName: role ? role.name : '미배정', base, bonus: s.bonus || 0, penalty: s.penalty || 0, gross, tax, net };
    };

    container.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">💼 1인 1역 목록 및 월급 설정</h3>
            <div class="flex-row">
              <button class="btn btn-sm btn-outline" id="btn-bulk-role">📥 엑셀 업로드</button>
              <button class="btn btn-sm btn-primary" id="btn-add-role">+ 역할 추가</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>역할명</th>
                  <th>정원</th>
                  <th class="text-right">기본 월급</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                ${state.roles.map((r) => {
                  const assignedCount = state.students.filter((s) => s.roleId === r.id).length;
                  return `
                    <tr>
                      <td>
                        <strong>${r.name}</strong>
                        ${r.permission && r.permission !== 'NONE' ? `<span class="badge badge-indigo" style="margin-left:4px;">${PERMISSION_LABELS[r.permission] || r.permission}</span>` : ''}
                        <div class="text-muted" style="font-size:11px;">${r.description}</div>
                      </td>
                      <td>${assignedCount} / ${r.capacity}명</td>
                      <td class="text-right">${formatCurrency(r.salary, unit)}</td>
                      <td>
                        <button class="btn btn-sm btn-outline del-role-btn" data-id="${r.id}">삭제</button>
                      </td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">👥 학생 등록 및 관리</h3>
            <div class="flex-row">
              <button class="btn btn-sm btn-outline" id="btn-bulk-stu">📥 엑셀/일괄 등록</button>
              <button class="btn btn-sm btn-primary" id="btn-add-stu">+ 학생 추가</button>
            </div>
          </div>
          <p class="text-muted" style="font-size:13px; margin-top:0;">
            초기 PIN은 4자리이며, 학생이 분실 시 아래 표에서 바로 초기화할 수 있습니다.
          </p>
          <div class="flex-row mt-12">
            <button class="btn btn-soft" id="btn-rotate-roles">🎲 1인 1역 랜덤 로테이션 배정</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">💵 1인 1역 배정 · 수행 체크 · 월급 일괄 정산</h3>
            <div class="text-muted" style="font-size:12px;">보너스/감봉을 체크한 뒤 '월급 일괄 지급'을 누르면 디지털 월급 명세서가 발행됩니다. (소득세율 ${taxRate}% 자동 원천징수)</div>
          </div>
          <button class="btn btn-emerald" id="btn-run-payroll">💰 이번 달 월급 일괄 지급</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>번호/이름</th>
                <th>1인 1역 배정</th>
                <th class="text-right">기본급</th>
                <th class="text-right">보너스/감봉 체크</th>
                <th class="text-right">소득세(${taxRate}%)</th>
                <th class="text-right">실수령액</th>
                <th class="text-right">현재 잔액</th>
                <th>PIN</th>
              </tr>
            </thead>
            <tbody>
              ${state.students
                .slice()
                .sort((a, b) => a.number - b.number)
                .map((s) => {
                  const p = previewPayroll(s);
                  return `
                    <tr>
                      <td><strong>${s.number}번 ${s.name}</strong></td>
                      <td>
                        <select class="select role-assign-select" data-stu="${s.id}" style="min-width:140px; padding:5px 8px;">
                          <option value="">미배정</option>
                          ${state.roles.map((r) => `<option value="${r.id}" ${s.roleId === r.id ? 'selected' : ''}>${r.name} (${r.salary})</option>`).join('')}
                        </select>
                      </td>
                      <td class="text-right">${formatCurrency(p.base, unit)}</td>
                      <td class="text-right">
                        <span class="text-emerald">+${p.bonus}</span> / <span class="text-rose">-${p.penalty}</span>
                        <div class="flex-row" style="justify-content:flex-end; margin-top:4px;">
                          <button class="btn btn-sm btn-outline stu-bonus-btn" data-id="${s.id}">+50</button>
                          <button class="btn btn-sm btn-outline stu-penalty-btn" data-id="${s.id}">-50</button>
                        </div>
                      </td>
                      <td class="text-right text-muted">-${formatCurrency(p.tax, unit)}</td>
                      <td class="text-right"><strong>${formatCurrency(p.net, unit)}</strong></td>
                      <td class="text-right">
                        <div class="flex-row" style="justify-content:flex-end;">
                          <span>${formatCurrency(s.balance, unit)}</span>
                          <button class="btn btn-sm btn-outline edit-stu-bal-btn" data-id="${s.id}">수정</button>
                        </div>
                      </td>
                      <td>
                        <button class="btn btn-sm btn-outline reset-pin-btn" data-id="${s.id}" title="현재 PIN: ${s.pin}">PIN(${s.pin})</button>
                      </td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#btn-bulk-role').onclick = () => {
      openModal('1인 1역 엑셀 일괄 업로드', `
        <div class="form-group">
          <p class="text-muted" style="font-size:12px; margin-top:0;">
            엑셀(<code>.xlsx</code>, <code>.xls</code>) 또는 <code>.csv</code> 파일을 업로드하세요.<br/>
            열 순서: <strong>역할명 | 업무설명 | 정원 | 기본월급</strong>
          </p>
          <button type="button" class="btn btn-sm btn-soft" id="btn-dl-role-tpl">📄 양식 파일 다운로드 (1인1역_양식.csv)</button>
        </div>
        <form id="bulk-role-form">
          <div class="form-group">
            <label class="form-label">파일 선택</label>
            <input class="input" type="file" name="file" accept=".xlsx,.xls,.csv" required />
          </div>
          <div class="form-group">
            <label style="display:flex; align-items:center; gap:6px; font-size:13px; cursor:pointer;">
              <input type="checkbox" name="replaceAll" />
              기존 1인 1역 목록을 지우고 새로 덮어쓰기
            </label>
          </div>
          <button class="btn btn-primary" type="submit" style="width:100%;">엑셀 업로드 적용</button>
        </form>
      `);
      document.querySelector('#btn-dl-role-tpl').onclick = () => {
        downloadCsvTemplate('1인1역_양식.csv', [
          ['역할명', '업무설명', '정원', '기본월급'],
          ['학급 은행원', '저축 가입 안내 및 화폐 흐름 점검', '2', '1200'],
          ['칠판 지우개', '수업 후 칠판 정리', '2', '1000'],
        ]);
      };
      document.querySelector('#bulk-role-form').onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const file = fd.get('file');
        const replaceAll = fd.get('replaceAll') === 'on';
        try {
          const rows = await parseSpreadsheetFile(file);
          const dataRows = rows.filter((r, idx) => {
            if (idx === 0 && (r[0].includes('역할') || r[0].toLowerCase().includes('role'))) return false;
            return r[0] !== '';
          });
          if (dataRows.length === 0) throw new Error('등록할 역할 데이터가 없습니다.');
          if (replaceAll) {
            state.roles = [];
            state.students.forEach((s) => (s.roleId = null));
          }
          let added = 0;
          for (const r of dataRows) {
            const name = r[0];
            const description = r[1] || '';
            const capacity = Math.max(1, parseInt(r[2], 10) || 1);
            const salary = Math.max(0, parseInt(String(r[3] || '1000').replace(/,/g, ''), 10) || 0);
            state.roles.push({
              id: generateId('role'),
              name,
              description,
              capacity,
              salary,
            });
            added++;
          }
          saveState(state);
          closeModal();
          showToast(`${added}개의 1인 1역을 업로드했습니다.`, 'success');
          rerender();
        } catch (err) {
          showToast(err.message || '파일 처리 중 오류가 발생했습니다.', 'error');
        }
      };
    };

    container.querySelector('#btn-add-role').onclick = () => {
      openModal('새 1인 1역 추가', `
        <form id="add-role-form">
          <div class="form-group">
            <label class="form-label">역할명</label>
            <input class="input" name="name" placeholder="예: 에너지 지킴이" required />
          </div>
          <div class="form-group">
            <label class="form-label">업무 설명</label>
            <input class="input" name="description" placeholder="예: 이동 수업 시 교실 불 끄기" required />
          </div>
          <div class="grid grid-2" style="gap:10px;">
            <div class="form-group">
              <label class="form-label">정원(명)</label>
              <input class="input" type="number" name="capacity" value="2" min="1" required />
            </div>
            <div class="form-group">
              <label class="form-label">기본 월급 (${unit})</label>
              <input class="input" type="number" name="salary" value="1000" min="0" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">학생 공무원 위임 권한 (선택)</label>
            <select class="select" name="permission">
              <option value="NONE">일반 역할 (권한 위임 없음)</option>
              <option value="BANKER">은행원 (예금·잔액 조회)</option>
              <option value="STORE_MANAGER">장터 매니저 (쿠폰 사용 처리)</option>
              <option value="TAX_OFFICER">세무서장 (세금·국고 현황)</option>
            </select>
          </div>
          <button class="btn btn-primary" type="submit" style="width:100%;">등록하기</button>
        </form>
      `);
      document.querySelector('#add-role-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        state.roles.push({
          id: generateId('role'),
          name: fd.get('name').trim(),
          description: fd.get('description').trim(),
          capacity: Number(fd.get('capacity')),
          salary: Number(fd.get('salary')),
          permission: fd.get('permission') || 'NONE',
        });
        saveState(state);
        closeModal();
        showToast('새 역할이 등록되었습니다.', 'success');
        rerender();
      };
    };

    container.querySelectorAll('.del-role-btn').forEach((btn) => {
      btn.onclick = () => {
        state.roles = state.roles.filter((r) => r.id !== btn.dataset.id);
        state.students.forEach((s) => {
          if (s.roleId === btn.dataset.id) s.roleId = null;
        });
        saveState(state);
        showToast('역할이 삭제되었습니다.');
        rerender();
      };
    });

    container.querySelector('#btn-add-stu').onclick = () => {
      const nextNum = state.students.reduce((m, s) => Math.max(m, s.number), 0) + 1;
      openModal('학생 개별 등록', `
        <form id="add-stu-form">
          <div class="grid grid-2" style="gap:10px;">
            <div class="form-group">
              <label class="form-label">번호</label>
              <input class="input" type="number" name="number" value="${nextNum}" min="1" required />
            </div>
            <div class="form-group">
              <label class="form-label">이름</label>
              <input class="input" name="name" placeholder="홍길동" required />
            </div>
          </div>
          <div class="grid grid-2" style="gap:10px;">
            <div class="form-group">
              <label class="form-label">초기 PIN (4자리)</label>
              <input class="input" name="pin" value="1234" maxlength="4" pattern="\\d{4}" required />
            </div>
            <div class="form-group">
              <label class="form-label">초기 자본금 (${unit})</label>
              <input class="input" type="number" name="balance" value="1000" min="0" required />
            </div>
          </div>
          <button class="btn btn-primary" type="submit" style="width:100%;">등록하기</button>
        </form>
      `);
      document.querySelector('#add-stu-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        state.students.push({
          id: generateId('stu'),
          number: Number(fd.get('number')),
          name: fd.get('name').trim(),
          pin: fd.get('pin').trim(),
          balance: Number(fd.get('balance')),
          roleId: null,
          bonus: 0,
          penalty: 0,
          lastVisitedAt: new Date().toISOString(),
        });
        saveState(state);
        closeModal();
        showToast('학생이 등록되었습니다.', 'success');
        rerender();
      };
    };

    container.querySelector('#btn-bulk-stu').onclick = () => {
      openModal('학생 명단 엑셀 / 일괄 등록', `
        <div class="form-group">
          <p class="text-muted" style="font-size:12px; margin-top:0;">
            <strong>방법 1. 엑셀 파일 업로드</strong> (<code>.xlsx</code>, <code>.xls</code>, <code>.csv</code>)<br/>
            열 순서: <strong>번호 | 이름 | PIN(선택) | 초기자본금(선택) | 1인1역(선택)</strong>
          </p>
          <button type="button" class="btn btn-sm btn-soft" id="btn-dl-stu-tpl">📄 양식 파일 다운로드 (학생명단_양식.csv)</button>
        </div>
        <form id="bulk-stu-file-form" style="padding-bottom:14px; border-bottom:1px solid var(--border); margin-bottom:14px;">
          <div class="form-group">
            <input class="input" type="file" name="file" accept=".xlsx,.xls,.csv" required />
          </div>
          <div class="form-group">
            <label style="display:flex; align-items:center; gap:6px; font-size:13px; cursor:pointer;">
              <input type="checkbox" name="replaceAll" />
              기존 학생 명단을 지우고 새로 덮어쓰기
            </label>
          </div>
          <button class="btn btn-primary" type="submit" style="width:100%;">엑셀 파일로 일괄 등록</button>
        </form>

        <form id="bulk-stu-form">
          <div class="form-group">
            <label class="form-label">방법 2. 텍스트 붙여넣기 ("번호 이름", 초기 PIN: 1234, 초기금: 1,000)</label>
            <textarea class="textarea" name="lines" rows="4" placeholder="7 김철수&#10;8 이영희&#10;9 박민수" required></textarea>
          </div>
          <button class="btn btn-outline" type="submit" style="width:100%;">텍스트로 일괄 등록</button>
        </form>
      `);
      document.querySelector('#btn-dl-stu-tpl').onclick = () => {
        downloadCsvTemplate('학생명단_양식.csv', [
          ['번호', '이름', 'PIN', '초기자본금', '1인1역'],
          ['1', '김민준', '1111', '1000', '학급 은행원'],
          ['2', '이서윤', '2222', '1000', '칠판 지우개'],
        ]);
      };
      document.querySelector('#bulk-stu-file-form').onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const file = fd.get('file');
        const replaceAll = fd.get('replaceAll') === 'on';
        try {
          const rows = await parseSpreadsheetFile(file);
          const dataRows = rows.filter((r, idx) => {
            if (idx === 0 && (r[0].includes('번호') || r[1]?.includes('이름'))) return false;
            return !Number.isNaN(parseInt(r[0], 10)) && (r[1] || '') !== '';
          });
          if (dataRows.length === 0) throw new Error('등록할 학생 데이터가 없습니다.');
          if (replaceAll) state.students = [];
          let added = 0;
          for (const r of dataRows) {
            const num = parseInt(r[0], 10);
            const name = r[1];
            const pinRaw = String(r[2] || '').trim();
            const pin = /^\d{4}$/.test(pinRaw) ? pinRaw : '1234';
            const balance = Math.max(0, parseInt(String(r[3] || '1000').replace(/,/g, ''), 10) || 1000);
            const roleName = String(r[4] || '').trim();
            const matchedRole = roleName ? state.roles.find((role) => role.name === roleName) : null;
            state.students.push({
              id: generateId('stu'),
              number: num,
              name,
              pin,
              balance,
              roleId: matchedRole ? matchedRole.id : null,
              bonus: 0,
              penalty: 0,
              lastVisitedAt: new Date().toISOString(),
            });
            added++;
          }
          saveState(state);
          closeModal();
          showToast(`${added}명의 학생을 엑셀에서 등록했습니다.`, 'success');
          rerender();
        } catch (err) {
          showToast(err.message || '파일 처리 중 오류가 발생했습니다.', 'error');
        }
      };
      document.querySelector('#bulk-stu-form').onsubmit = (e) => {
        e.preventDefault();
        const lines = new FormData(e.target).get('lines').split('\n').map((l) => l.trim()).filter(Boolean);
        let added = 0;
        for (const line of lines) {
          const parts = line.split(/\s+/);
          const num = parseInt(parts[0], 10);
          const name = parts.slice(1).join(' ');
          if (!Number.isNaN(num) && name) {
            state.students.push({
              id: generateId('stu'),
              number: num,
              name,
              pin: '1234',
              balance: 1000,
              roleId: null,
              bonus: 0,
              penalty: 0,
              lastVisitedAt: new Date().toISOString(),
            });
            added++;
          }
        }
        saveState(state);
        closeModal();
        showToast(`${added}명의 학생을 등록했습니다.`, 'success');
        rerender();
      };
    };

    container.querySelector('#btn-rotate-roles').onclick = () => {
      if (state.roles.length === 0) {
        showToast('먼저 1인 1역 역할을 등록해주세요.', 'error');
        return;
      }
      const pool = [];
      state.roles.forEach((r) => {
        for (let i = 0; i < r.capacity; i++) pool.push(r.id);
      });
      // Shuffle pool
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      state.students.forEach((s, idx) => {
        s.roleId = pool[idx % pool.length] || null;
      });
      saveState(state);
      showToast('1인 1역 랜덤 로테이션 배정이 완료되었습니다!', 'success');
      rerender();
    };

    container.querySelectorAll('.edit-stu-bal-btn').forEach((btn) => {
      btn.onclick = () => {
        const stu = state.students.find((s) => s.id === btn.dataset.id);
        if (!stu) return;
        openModal(`잔액 수정 - ${stu.number}번 ${stu.name}`, `
          <form id="edit-stu-bal-form">
            <div class="form-group">
              <label class="form-label">새 잔액 (${unit})</label>
              <input class="input" type="number" name="balance" value="${stu.balance}" min="0" required />
            </div>
            <div class="form-group">
              <label class="form-label">수정 사유 (선택)</label>
              <input class="input" name="reason" placeholder="예: 오프라인 화폐 이월 정산" />
            </div>
            <button class="btn btn-primary" type="submit" style="width:100%;">잔액 저장</button>
          </form>
        `);
        document.querySelector('#edit-stu-bal-form').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const newBal = Math.max(0, Math.round(Number(fd.get('balance'))));
          const prevBal = stu.balance;
          const reason = fd.get('reason').trim() || '교사 직접 잔액 수정';
          stu.balance = newBal;
          state.transactions.unshift({
            id: generateId('tx'),
            createdAt: new Date().toISOString(),
            type: 'BALANCE_ADJUST',
            fromId: 'TREASURY',
            fromName: '교사 정정',
            toId: stu.id,
            toName: `${stu.number}번 ${stu.name}`,
            amount: Math.abs(newBal - prevBal),
            reason: `[잔액 수정] ${reason} (${prevBal} → ${newBal})`,
            balanceAfter: newBal,
            cancelled: false,
          });
          saveState(state);
          closeModal();
          showToast(`${stu.name} 학생의 잔액을 ${formatCurrency(newBal, unit)}로 수정했습니다.`, 'success');
          rerender();
        };
      };
    });

    container.querySelectorAll('.role-assign-select').forEach((sel) => {
      sel.onchange = () => {
        const stu = state.students.find((s) => s.id === sel.dataset.stu);
        if (stu) {
          stu.roleId = sel.value || null;
          saveState(state);
          rerender();
        }
      };
    });

    container.querySelectorAll('.stu-bonus-btn').forEach((btn) => {
      btn.onclick = () => {
        const stu = state.students.find((s) => s.id === btn.dataset.id);
        if (stu) {
          stu.bonus = (stu.bonus || 0) + 50;
          saveState(state);
          rerender();
        }
      };
    });

    container.querySelectorAll('.stu-penalty-btn').forEach((btn) => {
      btn.onclick = () => {
        const stu = state.students.find((s) => s.id === btn.dataset.id);
        if (stu) {
          stu.penalty = (stu.penalty || 0) + 50;
          saveState(state);
          rerender();
        }
      };
    });

    container.querySelectorAll('.reset-pin-btn').forEach((btn) => {
      btn.onclick = () => {
        const stu = state.students.find((s) => s.id === btn.dataset.id);
        if (stu) {
          stu.pin = '0000';
          saveState(state);
          showToast(`${stu.name} 학생의 PIN을 0000으로 초기화했습니다.`, 'success');
          rerender();
        }
      };
    });

    container.querySelector('#btn-run-payroll').onclick = () => {
      let paidCount = 0;
      const monthLabel = new Date().toISOString().slice(0, 7);
      for (const s of state.students) {
        const p = previewPayroll(s);
        if (p.net <= 0) continue;
        executeTransfer(state, {
          type: 'PAYROLL',
          fromId: 'TREASURY',
          toId: s.id,
          amount: p.net,
          reason: `${monthLabel} 월급 (${p.roleName})`,
        });
        if (p.tax > 0) {
          state.settings.treasuryBalance += p.tax;
        }
        state.payslips.unshift({
          id: generateId('pay'),
          createdAt: new Date().toISOString(),
          studentId: s.id,
          month: monthLabel,
          roleName: p.roleName,
          base: p.base,
          bonus: p.bonus,
          penalty: p.penalty,
          tax: p.tax,
          net: p.net,
        });
        s.bonus = 0;
        s.penalty = 0;
        paidCount++;
      }
      saveState(state);
      showToast(`${paidCount}명에게 월급 지급 및 명세서 발행을 완료했습니다!`, 'success');
      rerender();
    };
  }

  function renderTaxAndBank() {
    const savingsOn = state.settings.features.savings;

    container.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🏛️ 세금 정책 및 일괄 징수</h3>
          </div>
          <form id="tax-config-form">
            <div class="grid grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">월급 소득세율 (%)</label>
                <input class="input" type="number" name="incomeTaxRate" value="${state.settings.incomeTaxRate}" min="0" max="50" required />
              </div>
              <div class="form-group">
                <label class="form-label">고정세 / 자리세 (${unit})</label>
                <input class="input" type="number" name="fixedTaxAmount" value="${state.settings.fixedTaxAmount}" min="0" required />
              </div>
            </div>
            <div class="flex-row">
              <button class="btn btn-primary" type="submit">세율 저장</button>
              <button class="btn btn-rose" type="button" id="btn-collect-fixed-tax">전체 학생 자리세(${state.settings.fixedTaxAmount} ${unit}) 일괄 징수</button>
            </div>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🏦 국고 (학급 금고) 관리 — 잔액: ${formatCurrency(state.settings.treasuryBalance, unit)}</h3>
            <button class="btn btn-sm btn-outline" id="btn-edit-treasury">잔액 수정</button>
          </div>
          <form id="treasury-exp-form" class="flex-row mb-16">
            <input class="input" name="title" placeholder="지출 내역 (예: 학급 간식 파티)" style="flex:2;" required />
            <input class="input" type="number" name="amount" placeholder="금액" min="1" style="flex:1;" required />
            <button class="btn btn-outline" type="submit">지출 기록</button>
          </form>
          <div class="table-wrap" style="max-height:160px; overflow-y:auto;">
            <table>
              <thead><tr><th>일시</th><th>사용처</th><th class="text-right">금액</th></tr></thead>
              <tbody>
                ${state.treasuryExpenses.map((ex) => `
                  <tr>
                    <td>${formatDateTime(ex.createdAt)}</td>
                    <td>${ex.title}</td>
                    <td class="text-right text-rose">-${formatCurrency(ex.amount, unit)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      ${
        savingsOn
          ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🐷 예·적금 상품 및 가입 현황 (ON)</h3>
            <button class="btn btn-sm btn-primary" id="btn-add-savings">+ 예금 상품 추가</button>
          </div>
          <div class="grid grid-2">
            <div>
              <h4 style="margin:0 0 8px; font-size:14px;">운영 중인 상품</h4>
              <table>
                <thead><tr><th>상품명</th><th>기간</th><th class="text-right">이자율</th></tr></thead>
                <tbody>
                  ${state.savingsProducts.map((sp) => `
                    <tr>
                      <td>${sp.name}</td>
                      <td>${sp.periodDays}일</td>
                      <td class="text-right text-emerald">${sp.rate}%</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div>
              <h4 style="margin:0 0 8px; font-size:14px;">학생 가입 계좌 (만기 정산 가능)</h4>
              <table>
                <thead><tr><th>학생</th><th>원금</th><th>만기 수령액</th><th>상태/관리</th></tr></thead>
                <tbody>
                  ${
                    state.savingsAccounts.length === 0
                      ? '<tr><td colspan="4" class="text-muted">가입된 예금 계좌가 없습니다.</td></tr>'
                      : state.savingsAccounts.map((acc) => {
                          const stu = state.students.find((s) => s.id === acc.studentId);
                          const maturityAmt = acc.principal + Math.floor((acc.principal * acc.rate) / 100);
                          return `
                            <tr>
                              <td>${stu ? `${stu.number}번 ${stu.name}` : '-'} (${acc.productName})</td>
                              <td>${formatCurrency(acc.principal, unit)}</td>
                              <td class="text-emerald">${formatCurrency(maturityAmt, unit)}</td>
                              <td>
                                ${
                                  acc.status === 'ACTIVE'
                                    ? `<button class="btn btn-sm btn-emerald settle-savings-btn" data-id="${acc.id}">만기 지급</button>`
                                    : `<span class="badge badge-gray">${acc.status === 'MATURED' ? '만기완료' : '중도해지'}</span>`
                                }
                              </td>
                            </tr>`;
                        }).join('')
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `
          : `<div class="card text-muted">💡 예·적금 기능이 현재 꺼져 있습니다. [학급 설정]에서 켤 수 있습니다.</div>`
      }
    `;

    container.querySelector('#tax-config-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.settings.incomeTaxRate = Number(fd.get('incomeTaxRate'));
      state.settings.fixedTaxAmount = Number(fd.get('fixedTaxAmount'));
      saveState(state);
      showToast('세금 설정이 저장되었습니다.', 'success');
      rerender();
    };

    container.querySelector('#btn-collect-fixed-tax').onclick = () => {
      const amt = state.settings.fixedTaxAmount;
      if (amt <= 0) return;
      state.students.forEach((s) => {
        executeTransfer(state, {
          type: 'TAX',
          fromId: s.id,
          toId: 'TREASURY',
          amount: amt,
          reason: '정기 자리세(고정세) 납부',
          allowNegative: true,
        });
      });
      showToast(`전체 학생(${state.students.length}명)에게 자리세를 징수했습니다.`, 'success');
      rerender();
    };

    container.querySelector('#btn-edit-treasury').onclick = () => {
      openModal('학급 금고(국고) 잔액 수정', `
        <form id="edit-treasury-form">
          <div class="form-group">
            <label class="form-label">새 금고 잔액 (${unit})</label>
            <input class="input" type="number" name="balance" value="${state.settings.treasuryBalance}" min="0" required />
          </div>
          <div class="form-group">
            <label class="form-label">수정 사유 (선택)</label>
            <input class="input" name="reason" placeholder="예: 기존 오프라인 학급 금고 이월" />
          </div>
          <button class="btn btn-primary" type="submit" style="width:100%;">잔액 저장</button>
        </form>
      `);
      document.querySelector('#edit-treasury-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const newBal = Math.max(0, Math.round(Number(fd.get('balance'))));
        const reason = fd.get('reason').trim() || '교사 직접 잔액 수정';
        const prevBal = state.settings.treasuryBalance;
        state.settings.treasuryBalance = newBal;
        state.transactions.unshift({
          id: generateId('tx'),
          createdAt: new Date().toISOString(),
          type: 'TREASURY_ADJUST',
          fromId: 'TREASURY',
          fromName: '학급 금고',
          toId: 'TREASURY',
          toName: '학급 금고',
          amount: Math.abs(newBal - prevBal),
          reason: `[금고 수정] ${reason} (${prevBal} → ${newBal})`,
          balanceAfter: newBal,
          cancelled: false,
        });
        saveState(state);
        closeModal();
        showToast('학급 금고 잔액이 수정되었습니다.', 'success');
        rerender();
      };
    };

    container.querySelector('#treasury-exp-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const amt = Number(fd.get('amount'));
      if (state.settings.treasuryBalance < amt) {
        showToast('국고 잔액이 부족합니다.', 'error');
        return;
      }
      state.settings.treasuryBalance -= amt;
      state.treasuryExpenses.unshift({
        id: generateId('exp'),
        createdAt: new Date().toISOString(),
        title: fd.get('title').trim(),
        amount: amt,
      });
      saveState(state);
      showToast('국고 지출이 기록되었습니다.', 'success');
      rerender();
    };

    if (savingsOn) {
      container.querySelector('#btn-add-savings').onclick = () => {
        openModal('새 예금 상품 개설', `
          <form id="add-sav-form">
            <div class="form-group">
              <label class="form-label">상품명</label>
              <input class="input" name="name" placeholder="예: 3주 만기 알뜰 예금" required />
            </div>
            <div class="grid grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">이자율 (%)</label>
                <input class="input" type="number" name="rate" value="15" min="1" required />
              </div>
              <div class="form-group">
                <label class="form-label">만기 기간 (일)</label>
                <input class="input" type="number" name="periodDays" value="21" min="1" required />
              </div>
            </div>
            <button class="btn btn-primary" type="submit" style="width:100%;">상품 개설</button>
          </form>
        `);
        document.querySelector('#add-sav-form').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          state.savingsProducts.push({
            id: generateId('sav'),
            name: fd.get('name').trim(),
            rate: Number(fd.get('rate')),
            periodDays: Number(fd.get('periodDays')),
            minAmount: 100,
            maxAmount: 5000,
            active: true,
          });
          saveState(state);
          closeModal();
          showToast('예금 상품이 개설되었습니다.', 'success');
          rerender();
        };
      };

      container.querySelectorAll('.settle-savings-btn').forEach((btn) => {
        btn.onclick = () => {
          const acc = state.savingsAccounts.find((a) => a.id === btn.dataset.id);
          if (!acc || acc.status !== 'ACTIVE') return;
          const total = acc.principal + Math.floor((acc.principal * acc.rate) / 100);
          executeTransfer(state, {
            type: 'SAVINGS_MATURITY',
            fromId: 'TREASURY',
            toId: acc.studentId,
            amount: total,
            reason: `[예금 만기] ${acc.productName} (원금+이자)`,
          });
          acc.status = 'MATURED';
          saveState(state);
          showToast('예금 만기 정산이 완료되었습니다!', 'success');
          rerender();
        };
      });
    }
  }

  function renderStoreAndStocks() {
    const storeOn = state.settings.features.store !== false;
    const auctionOn = state.settings.features.auction !== false;
    const stocksOn = state.settings.features.stocks;

    container.innerHTML = `
      ${
        storeOn
          ? `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🛒 용용장터 & 교사 대리 구매</h3>
            <button class="btn btn-sm btn-primary" id="btn-add-item">+ 상품 추가</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>상품명</th><th class="text-right">가격</th><th>재고</th><th>관리</th></tr></thead>
              <tbody>
                ${state.storeItems.map((item) => `
                  <tr>
                    <td>
                      <strong>${item.name}</strong>
                      <div class="text-muted" style="font-size:11px;">${item.description}</div>
                    </td>
                    <td class="text-right">${formatCurrency(item.price, unit)}</td>
                    <td>${item.stock}개</td>
                    <td>
                      <div class="flex-row">
                        <button class="btn btn-sm btn-soft proxy-buy-btn" data-id="${item.id}" ${item.stock <= 0 ? 'disabled' : ''}>대리구매</button>
                        <button class="btn btn-sm btn-outline edit-item-btn" data-id="${item.id}">수정</button>
                        <button class="btn btn-sm btn-rose del-item-btn" data-id="${item.id}">삭제</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🎟️ 발행된 쿠폰 관리 (사용 완료 처리)</h3>
          </div>
          <div class="table-wrap" style="max-height:300px; overflow-y:auto;">
            <table>
              <thead><tr><th>학생</th><th>쿠폰명</th><th>상태</th><th>처리</th></tr></thead>
              <tbody>
                ${
                  state.coupons.length === 0
                    ? '<tr><td colspan="4" class="text-muted">발행된 쿠폰이 없습니다.</td></tr>'
                    : state.coupons.map((cp) => {
                        const stu = state.students.find((s) => s.id === cp.studentId);
                        return `
                          <tr>
                            <td>${stu ? `${stu.number}번 ${stu.name}` : '-'}</td>
                            <td>${cp.itemName}</td>
                            <td><span class="badge ${cp.status === 'UNUSED' ? 'badge-emerald' : 'badge-gray'}">${cp.status === 'UNUSED' ? '미사용' : '사용완료'}</span></td>
                            <td>
                              ${
                                cp.status === 'UNUSED'
                                  ? `<button class="btn btn-sm btn-primary use-coupon-btn" data-id="${cp.id}">사용 완료</button>`
                                  : formatDateTime(cp.usedAt)
                              }
                            </td>
                          </tr>`;
                      }).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
      `
          : `<div class="card text-muted mb-16">💡 용용장터 기능이 현재 꺼져 있습니다. [학급 설정]에서 켤 수 있습니다.</div>`
      }

      ${
        auctionOn
          ? `
        <div class="card mb-16">
          <div class="card-header">
            <h3 class="card-title">🔨 학급 경매 관리</h3>
            <button class="btn btn-sm btn-primary" id="btn-add-auction">+ 경매 등록</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>경매 물품</th><th class="text-right">현재 입찰가</th><th>최고 입찰자</th><th>상태</th><th>관리</th></tr></thead>
              <tbody>
                ${
                  state.auctions.length === 0
                    ? '<tr><td colspan="5" class="text-muted">등록된 경매가 없습니다.</td></tr>'
                    : state.auctions.map((auc) => {
                        const bidder = state.students.find((s) => s.id === auc.highestBidderId);
                        return `
                          <tr>
                            <td>
                              <strong>${auc.title}</strong>
                              <div class="text-muted" style="font-size:11px;">${auc.description}</div>
                            </td>
                            <td class="text-right"><strong>${formatCurrency(auc.currentPrice, unit)}</strong></td>
                            <td>${bidder ? `${bidder.number}번 ${bidder.name}` : '<span class="text-muted">입찰 대기</span>'}</td>
                            <td><span class="badge ${auc.status === 'OPEN' ? 'badge-emerald' : 'badge-gray'}">${auc.status === 'OPEN' ? '진행중' : '낙찰완료'}</span></td>
                            <td>
                              <div class="flex-row">
                                ${
                                  auc.status === 'OPEN'
                                    ? `
                                      <button class="btn btn-sm btn-soft proxy-bid-btn" data-id="${auc.id}">대리입찰</button>
                                      <button class="btn btn-sm btn-emerald close-auc-btn" data-id="${auc.id}" ${!bidder ? 'disabled' : ''}>낙찰확정</button>
                                    `
                                    : ''
                                }
                                <button class="btn btn-sm btn-rose del-auc-btn" data-id="${auc.id}">삭제</button>
                              </div>
                            </td>
                          </tr>`;
                      }).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `
          : `<div class="card text-muted mb-16">💡 학급 경매 기능이 현재 꺼져 있습니다. [학급 설정]에서 켤 수 있습니다.</div>`
      }

      ${
        stocksOn
          ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📈 학급 주식시장 (주간/회차별 시세 업데이트)</h3>
            <button class="btn btn-sm btn-primary" id="btn-add-stock">+ 종목 추가</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>종목명</th><th class="text-right">현재 주가</th><th>최근 뉴스 공시</th><th>시세 업데이트</th></tr></thead>
              <tbody>
                ${state.stocks.map((stk) => {
                  const diff = stk.price - stk.prevPrice;
                  const diffClass = diff > 0 ? 'text-emerald' : diff < 0 ? 'text-rose' : 'text-muted';
                  return `
                    <tr>
                      <td><strong>${stk.name}</strong> <span class="badge badge-indigo">${stk.ticker}</span></td>
                      <td class="text-right">
                        <strong>${formatCurrency(stk.price, unit)}</strong>
                        <div class="${diffClass}" style="font-size:11px;">${diff >= 0 ? `+${diff}` : diff}</div>
                      </td>
                      <td style="white-space:normal; max-width:280px;">${stk.news}</td>
                      <td>
                        <button class="btn btn-sm btn-outline update-stock-btn" data-id="${stk.id}">주가/뉴스 갱신</button>
                      </td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `
          : `<div class="card text-muted">💡 학급 주식시장 기능이 현재 꺼져 있습니다. [학급 설정]에서 켤 수 있습니다.</div>`
      }
    `;

    if (storeOn) {
      container.querySelector('#btn-add-item').onclick = () => {
        openModal('용용장터 상품 추가', `
          <form id="add-item-form">
            <div class="form-group">
              <label class="form-label">상품명</label>
              <input class="input" name="name" placeholder="예: 1인 1역 휴가권" required />
            </div>
            <div class="form-group">
              <label class="form-label">설명</label>
              <input class="input" name="description" placeholder="1일간 1인 1역 면제" required />
            </div>
            <div class="grid grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">가격 (${unit})</label>
                <input class="input" type="number" name="price" value="500" min="1" required />
              </div>
              <div class="form-group">
                <label class="form-label">재고 수량</label>
                <input class="input" type="number" name="stock" value="5" min="1" required />
              </div>
            </div>
            <button class="btn btn-primary" type="submit" style="width:100%;">등록하기</button>
          </form>
        `);
        document.querySelector('#add-item-form').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          state.storeItems.push({
            id: generateId('item'),
            name: fd.get('name').trim(),
            description: fd.get('description').trim(),
            price: Number(fd.get('price')),
            stock: Number(fd.get('stock')),
            active: true,
          });
          saveState(state);
          closeModal();
          showToast('용용장터 상품이 등록되었습니다.', 'success');
          rerender();
        };
      };

      container.querySelectorAll('.edit-item-btn').forEach((btn) => {
        btn.onclick = () => {
          const item = state.storeItems.find((i) => i.id === btn.dataset.id);
          if (!item) return;
          openModal(`상품 수정 - ${item.name}`, `
            <form id="edit-item-form">
              <div class="form-group">
                <label class="form-label">상품명</label>
                <input class="input" name="name" value="${item.name}" required />
              </div>
              <div class="form-group">
                <label class="form-label">설명</label>
                <input class="input" name="description" value="${item.description}" required />
              </div>
              <div class="grid grid-2" style="gap:10px;">
                <div class="form-group">
                  <label class="form-label">가격 (${unit})</label>
                  <input class="input" type="number" name="price" value="${item.price}" min="1" required />
                </div>
                <div class="form-group">
                  <label class="form-label">재고 수량</label>
                  <input class="input" type="number" name="stock" value="${item.stock}" min="0" required />
                </div>
              </div>
              <button class="btn btn-primary" type="submit" style="width:100%;">수정 저장</button>
            </form>
          `);
          document.querySelector('#edit-item-form').onsubmit = (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            item.name = fd.get('name').trim();
            item.description = fd.get('description').trim();
            item.price = Number(fd.get('price'));
            item.stock = Number(fd.get('stock'));
            saveState(state);
            closeModal();
            showToast('상품 정보가 수정되었습니다.', 'success');
            rerender();
          };
        };
      });

      container.querySelectorAll('.del-item-btn').forEach((btn) => {
        btn.onclick = () => {
          const item = state.storeItems.find((i) => i.id === btn.dataset.id);
          if (!item) return;
          state.storeItems = state.storeItems.filter((i) => i.id !== btn.dataset.id);
          saveState(state);
          showToast(`"${item.name}" 상품을 삭제했습니다.`);
          rerender();
        };
      });

      container.querySelectorAll('.proxy-buy-btn').forEach((btn) => {
        btn.onclick = () => {
          const item = state.storeItems.find((i) => i.id === btn.dataset.id);
          if (!item || item.stock <= 0) return;
          openModal(`교사 대리 구매 - ${item.name}`, `
            <form id="proxy-buy-form">
              <div class="form-group">
                <label class="form-label">구매할 학생 선택 (가격: ${formatCurrency(item.price, unit)})</label>
                <select class="select" name="studentId" required>
                  ${state.students.map((s) => `<option value="${s.id}">${s.number}번 ${s.name} (잔액: ${formatCurrency(s.balance, unit)})</option>`).join('')}
                </select>
              </div>
              <button class="btn btn-primary" type="submit" style="width:100%;">대리 구매 확정</button>
            </form>
          `);
          document.querySelector('#proxy-buy-form').onsubmit = (e) => {
            e.preventDefault();
            const studentId = new FormData(e.target).get('studentId');
            try {
              executeTransfer(state, {
                type: 'STORE',
                fromId: studentId,
                toId: 'TREASURY',
                amount: item.price,
                reason: `[용용장터 구매] ${item.name}`,
              });
              item.stock -= 1;
              state.coupons.unshift({
                id: generateId('cpn'),
                studentId,
                itemId: item.id,
                itemName: item.name,
                purchasedAt: new Date().toISOString(),
                status: 'UNUSED',
                usedAt: null,
              });
              saveState(state);
              closeModal();
              showToast('대리 구매 및 쿠폰 지급이 완료되었습니다.', 'success');
              rerender();
            } catch (err) {
              showToast(err.message, 'error');
            }
          };
        };
      });

      container.querySelectorAll('.use-coupon-btn').forEach((btn) => {
        btn.onclick = () => {
          const cp = state.coupons.find((c) => c.id === btn.dataset.id);
          if (cp) {
            cp.status = 'USED';
            cp.usedAt = new Date().toISOString();
            saveState(state);
            showToast('쿠폰을 사용 완료 처리했습니다.', 'success');
            rerender();
          }
        };
      });
    }

    if (stocksOn) {
      container.querySelector('#btn-add-stock').onclick = () => {
        openModal('새 주식 종목 추가', `
          <form id="add-stock-form">
            <div class="form-group">
              <label class="form-label">종목명</label>
              <input class="input" name="name" placeholder="예: 체육시간 협동 기업" required />
            </div>
            <div class="grid grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">티커 (영문 코드)</label>
                <input class="input" name="ticker" placeholder="SPORT" required />
              </div>
              <div class="form-group">
                <label class="form-label">초기 주가 (${unit})</label>
                <input class="input" type="number" name="price" value="100" min="1" required />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">초기 공시 뉴스</label>
              <input class="input" name="news" value="신규 상장되었습니다!" required />
            </div>
            <button class="btn btn-primary" type="submit" style="width:100%;">상장하기</button>
          </form>
        `);
        document.querySelector('#add-stock-form').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const price = Number(fd.get('price'));
          state.stocks.push({
            id: generateId('stk'),
            name: fd.get('name').trim(),
            ticker: fd.get('ticker').trim().toUpperCase(),
            price,
            prevPrice: price,
            news: fd.get('news').trim(),
            updatedAt: new Date().toISOString(),
          });
          saveState(state);
          closeModal();
          showToast('종목이 상장되었습니다.', 'success');
          rerender();
        };
      };

      container.querySelectorAll('.update-stock-btn').forEach((btn) => {
        btn.onclick = () => {
          const stk = state.stocks.find((s) => s.id === btn.dataset.id);
          if (!stk) return;
          openModal(`시세 갱신 - ${stk.name}`, `
            <form id="upd-stock-form">
              <div class="form-group">
                <label class="form-label">새 주가 (현재: ${stk.price} ${unit})</label>
                <input class="input" type="number" name="price" value="${stk.price}" min="1" required />
              </div>
              <div class="form-group">
                <label class="form-label">경제 뉴스 공시</label>
                <input class="input" name="news" value="${stk.news}" required />
              </div>
              <button class="btn btn-primary" type="submit" style="width:100%;">시세 반영</button>
            </form>
          `);
          document.querySelector('#upd-stock-form').onsubmit = (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            stk.prevPrice = stk.price;
            stk.price = Number(fd.get('price'));
            stk.news = fd.get('news').trim();
            stk.updatedAt = new Date().toISOString();
            saveState(state);
            closeModal();
            showToast('주가와 뉴스가 반영되었습니다.', 'success');
            rerender();
          };
        };
      });
    }

    if (auctionOn) {
      container.querySelector('#btn-add-auction').onclick = () => {
        openModal('새 학급 경매 등록', `
          <form id="add-auc-form">
            <div class="form-group">
              <label class="form-label">경매 물품 / 특권명</label>
              <input class="input" name="title" placeholder="예: 교실 앞자리 1주일 우선권" required />
            </div>
            <div class="form-group">
              <label class="form-label">설명</label>
              <input class="input" name="description" placeholder="원하는 자리를 먼저 선택할 수 있는 특별권" required />
            </div>
            <div class="form-group">
              <label class="form-label">시작가 (${unit})</label>
              <input class="input" type="number" name="startPrice" value="500" min="1" required />
            </div>
            <button class="btn btn-primary" type="submit" style="width:100%;">경매 시작</button>
          </form>
        `);
        document.querySelector('#add-auc-form').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const startPrice = Number(fd.get('startPrice'));
          state.auctions.unshift({
            id: generateId('auc'),
            title: fd.get('title').trim(),
            description: fd.get('description').trim(),
            startPrice,
            currentPrice: startPrice,
            highestBidderId: null,
            status: 'OPEN',
            createdAt: new Date().toISOString(),
            closedAt: null,
          });
          saveState(state);
          closeModal();
          showToast('경매가 등록되었습니다.', 'success');
          rerender();
        };
      };

      container.querySelectorAll('.proxy-bid-btn').forEach((btn) => {
        btn.onclick = () => {
          const auc = state.auctions.find((a) => a.id === btn.dataset.id);
          if (!auc || auc.status !== 'OPEN') return;
          const minBid = auc.highestBidderId ? auc.currentPrice + 50 : auc.startPrice;
          openModal(`교사 대리 입찰 - ${auc.title}`, `
            <form id="proxy-bid-form">
              <div class="form-group">
                <label class="form-label">입찰 학생 선택</label>
                <select class="select" name="studentId" required>
                  ${state.students.map((s) => `<option value="${s.id}">${s.number}번 ${s.name} (잔액: ${formatCurrency(s.balance, unit)})</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">입찰 금액 (최소 ${formatCurrency(minBid, unit)})</label>
                <input class="input" type="number" name="bidAmount" value="${minBid}" min="${minBid}" required />
              </div>
              <button class="btn btn-primary" type="submit" style="width:100%;">입찰 반영</button>
            </form>
          `);
          document.querySelector('#proxy-bid-form').onsubmit = (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const studentId = fd.get('studentId');
            const bidAmount = Number(fd.get('bidAmount'));
            const stu = state.students.find((s) => s.id === studentId);
            if (!stu || stu.balance < bidAmount) {
              showToast('학생의 잔액이 부족해 입찰할 수 없습니다.', 'error');
              return;
            }
            auc.currentPrice = bidAmount;
            auc.highestBidderId = studentId;
            saveState(state);
            closeModal();
            showToast(`${stu.name} 학생이 ${formatCurrency(bidAmount, unit)}에 최고 입찰했습니다.`, 'success');
            rerender();
          };
        };
      });

      container.querySelectorAll('.close-auc-btn').forEach((btn) => {
        btn.onclick = () => {
          const auc = state.auctions.find((a) => a.id === btn.dataset.id);
          if (!auc || auc.status !== 'OPEN' || !auc.highestBidderId) return;
          try {
            executeTransfer(state, {
              type: 'AUCTION',
              fromId: auc.highestBidderId,
              toId: 'TREASURY',
              amount: auc.currentPrice,
              reason: `[학급 경매 낙찰] ${auc.title}`,
            });
            auc.status = 'CLOSED';
            auc.closedAt = new Date().toISOString();
            state.coupons.unshift({
              id: generateId('cpn'),
              studentId: auc.highestBidderId,
              itemId: auc.id,
              itemName: `[경매낙찰] ${auc.title}`,
              purchasedAt: new Date().toISOString(),
              status: 'UNUSED',
              usedAt: null,
            });
            saveState(state);
            showToast('낙찰이 확정되어 결제가 완료되고 쿠폰이 지급되었습니다!', 'success');
            rerender();
          } catch (err) {
            showToast(err.message, 'error');
          }
        };
      });

      container.querySelectorAll('.del-auc-btn').forEach((btn) => {
        btn.onclick = () => {
          state.auctions = state.auctions.filter((a) => a.id !== btn.dataset.id);
          saveState(state);
          showToast('경매가 삭제되었습니다.');
          rerender();
        };
      });
    }
  }

  function renderReports() {
    const rows = state.students
      .slice()
      .sort((a, b) => a.number - b.number)
      .map((s) => {
        const role = state.roles.find((r) => r.id === s.roleId);
        const rep = computeStudentReport(state, s);
        return { student: s, roleName: role ? role.name : '미배정', ...rep };
      });

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">📑 학기 말 경제 활동 리포트 요약</h3>
            <div class="text-muted" style="font-size:12px;">학생별 누적 월급, 납부 세금, 소비(장터·경매), 저축·투자 및 현재 순자산을 한눈에 확인합니다.</div>
          </div>
          <button class="btn btn-sm btn-primary" id="btn-dl-report-csv">📄 리포트 CSV 다운로드</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>번호/이름</th>
                <th>현재 1인 1역</th>
                <th class="text-right">누적 월급</th>
                <th class="text-right">납부 세금</th>
                <th class="text-right">장터·경매 소비</th>
                <th class="text-right">현금 잔액</th>
                <th class="text-right">예금·주식</th>
                <th class="text-right">총 순자산</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r) => `
                <tr>
                  <td><strong>${r.student.number}번 ${r.student.name}</strong></td>
                  <td>${r.roleName}</td>
                  <td class="text-right text-emerald">${formatCurrency(r.totalSalary, unit)}</td>
                  <td class="text-right text-muted">${formatCurrency(r.totalTax, unit)}</td>
                  <td class="text-right text-rose">${formatCurrency(r.totalSpent, unit)}</td>
                  <td class="text-right">${formatCurrency(r.student.balance, unit)}</td>
                  <td class="text-right">${formatCurrency(r.savingsPrincipal + r.stockValue, unit)}</td>
                  <td class="text-right"><strong>${formatCurrency(r.netWorth, unit)}</strong></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#btn-dl-report-csv').onclick = () => {
      downloadCsvTemplate('학급경제_활동리포트.csv', [
        ['번호', '이름', '1인1역', '누적월급', '납부세금', '장터경매소비', '현금잔액', '예금주식', '총순자산'],
        ...rows.map((r) => [
          r.student.number,
          r.student.name,
          r.roleName,
          r.totalSalary,
          r.totalTax,
          r.totalSpent,
          r.student.balance,
          r.savingsPrincipal + r.stockValue,
          r.netWorth,
        ]),
      ]);
    };
  }

  function renderMorningQuiz() {
    const mq = state.morningQuiz;
    const cfg = mq.autoConfig;
    const { grades, subjects, units, selected } = getQuizOptions(cfg.grade, cfg.subject, cfg.unit);
    const today = new Date().toISOString().slice(0, 10);
    const todaySubs = state.quizSubmissions.filter((s) => s.date === (mq.activeDate || today));

    container.innerHTML = `
      <div class="grid grid-2 mb-16">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🌅 아침활동 출제 설정</h3>
          </div>
          <div class="form-group" style="padding-bottom:10px; border-bottom:1px solid var(--border); margin-bottom:12px;">
            <form id="quiz-reward-form" class="flex-row" style="align-items:flex-end;">
              <div style="flex:1;">
                <label class="form-label">전체 문제 완료 시 보상금 (${unit})</label>
                <input class="input" type="number" name="completionReward" value="${mq.completionReward ?? 150}" min="1" required />
              </div>
              <button class="btn btn-outline" type="submit">보상금 저장</button>
            </form>
          </div>
          <div class="role-tabs" style="margin-bottom:14px;">
            <button type="button" class="role-tab ${mq.mode === 'AUTO' ? 'active' : ''}" id="mode-auto-btn">🤖 자동 출제 모드</button>
            <button type="button" class="role-tab ${mq.mode === 'MANUAL' ? 'active' : ''}" id="mode-manual-btn">✍️ 교사 직접 출제</button>
          </div>

          ${
            mq.mode === 'AUTO'
              ? `
            <form id="auto-quiz-form">
              <div class="grid grid-3" style="gap:8px;">
                <div class="form-group">
                  <label class="form-label">학년</label>
                  <select class="select" name="grade" id="quiz-grade-sel">
                    ${grades.map((g) => `<option value="${g}" ${selected.grade === g ? 'selected' : ''}>초등 ${g}학년</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">과목</label>
                  <select class="select" name="subject" id="quiz-subject-sel">
                    ${subjects.map((s) => `<option value="${s}" ${selected.subject === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">단원</label>
                  <select class="select" name="unit" id="quiz-unit-sel">
                    ${units.map((u) => `<option value="${u}" ${selected.unit === u ? 'selected' : ''}>${u}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="grid grid-2" style="gap:8px;">
                <div class="form-group">
                  <label class="form-label">문제 수 (최대 20문제)</label>
                  <input class="input" type="number" name="count" value="${cfg.count}" min="1" max="20" required />
                </div>
                <div class="form-group">
                  <label class="form-label">매일 업데이트 시간</label>
                  <input class="input" type="time" name="updateTime" value="${cfg.updateTime}" required />
                </div>
              </div>
              <div class="flex-row">
                <button class="btn btn-primary" type="submit">설정 저장</button>
                <button class="btn btn-emerald" type="button" id="btn-gen-quiz-now">🔄 설정대로 지금 바로 새 문제 뽑기</button>
              </div>
              <p class="text-muted" style="font-size:12px; margin-bottom:0;">
                매일 <strong>${cfg.updateTime}</strong> 이후 프로그램이 열리면 자동으로 오늘의 새 문제 세트가 업데이트됩니다. (마지막 갱신일: ${cfg.lastGeneratedDate || '-'})
              </p>
            </form>
          `
              : `
            <form id="manual-quiz-form">
              <div class="form-group">
                <label class="form-label">문제 내용</label>
                <input class="input" name="question" placeholder="예: 12와 18의 최대공약수는?" required />
              </div>
              <div class="grid grid-2" style="gap:8px;">
                <input class="input" name="opt0" placeholder="보기 1" required />
                <input class="input" name="opt1" placeholder="보기 2" required />
                <input class="input" name="opt2" placeholder="보기 3" required />
                <input class="input" name="opt3" placeholder="보기 4" required />
              </div>
              <div class="grid grid-2" style="gap:8px; margin-top:8px;">
                <div class="form-group">
                  <label class="form-label">정답 번호</label>
                  <select class="select" name="answer">
                    <option value="0">보기 1</option>
                    <option value="1">보기 2</option>
                    <option value="2">보기 3</option>
                    <option value="3">보기 4</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">힌트 (3회 오답 시 표시, 선택)</label>
                  <input class="input" name="hint" placeholder="예: 두 수를 공통으로 나누는 가장 큰 수" />
                </div>
              </div>
              <button class="btn btn-primary" type="submit" style="width:100%;">+ 직접 문제 추가</button>
            </form>
          `
          }
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📋 오늘의 문제 목록 (${mq.activeDate || today})</h3>
            <span class="badge badge-indigo">총 ${mq.questions.length}문제 · 완료 보상 ${formatCurrency(mq.completionReward ?? 150, unit)}</span>
          </div>
          <div style="max-height:360px; overflow-y:auto;">
            ${
              mq.questions.length === 0
                ? '<p class="text-muted" style="font-size:13px;">등록된 문제가 없습니다.</p>'
                : mq.questions
                    .map(
                      (q, idx) => `
                  <div style="border:1px solid var(--border); border-radius:10px; padding:10px; margin-bottom:8px; background:var(--surface-alt);">
                    <div class="flex-row" style="justify-content:space-between;">
                      <strong style="font-size:13px;">Q${idx + 1}. ${q.question}</strong>
                      <button class="btn btn-sm btn-rose del-quiz-q-btn" data-id="${q.id}">삭제</button>
                    </div>
                    <div class="text-muted" style="font-size:12px; margin-top:4px;">
                      정답: <strong>${q.options[q.answer]}</strong>${q.hint ? ` · 힌트: ${q.hint}` : ''}
                    </div>
                  </div>`
                    )
                    .join('')
            }
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">✅ 오늘 아침활동 완료 현황 (${todaySubs.length}명 완료)</h3>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>학생</th><th>풀이 결과</th><th class="text-right">지급 보상</th><th>완료 시각</th></tr></thead>
            <tbody>
              ${
                todaySubs.length === 0
                  ? '<tr><td colspan="4" class="text-muted">아직 오늘 아침활동을 완료한 학생이 없습니다.</td></tr>'
                  : todaySubs
                      .map((sub) => {
                        const stu = state.students.find((s) => s.id === sub.studentId);
                        return `
                          <tr>
                            <td>${stu ? `${stu.number}번 ${stu.name}` : '-'}</td>
                            <td>${sub.totalCount}문제 모두 해결</td>
                            <td class="text-right text-emerald">+${formatCurrency(sub.earned, unit)}</td>
                            <td>${formatDateTime(sub.submittedAt)}</td>
                          </tr>`;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#quiz-reward-form').onsubmit = (e) => {
      e.preventDefault();
      mq.completionReward = Math.max(1, Number(new FormData(e.target).get('completionReward')));
      saveState(state);
      showToast('완료 보상금이 저장되었습니다.', 'success');
      rerender();
    };

    container.querySelector('#mode-auto-btn').onclick = () => {
      mq.mode = 'AUTO';
      saveState(state);
      rerender();
    };
    container.querySelector('#mode-manual-btn').onclick = () => {
      mq.mode = 'MANUAL';
      saveState(state);
      rerender();
    };

    if (mq.mode === 'AUTO') {
      const gradeSel = container.querySelector('#quiz-grade-sel');
      const subjSel = container.querySelector('#quiz-subject-sel');
      gradeSel.onchange = () => {
        cfg.grade = gradeSel.value;
        const opt = getQuizOptions(cfg.grade, cfg.subject, cfg.unit);
        cfg.subject = opt.selected.subject;
        cfg.unit = opt.selected.unit;
        saveState(state);
        rerender();
      };
      subjSel.onchange = () => {
        cfg.subject = subjSel.value;
        const opt = getQuizOptions(cfg.grade, cfg.subject, cfg.unit);
        cfg.unit = opt.selected.unit;
        saveState(state);
        rerender();
      };

      const saveAutoForm = (formEl) => {
        const fd = new FormData(formEl);
        cfg.grade = fd.get('grade');
        cfg.subject = fd.get('subject');
        cfg.unit = fd.get('unit');
        cfg.count = Math.min(20, Math.max(1, Number(fd.get('count'))));
        cfg.updateTime = fd.get('updateTime');
        saveState(state);
      };

      container.querySelector('#auto-quiz-form').onsubmit = (e) => {
        e.preventDefault();
        saveAutoForm(e.target);
        showToast('자동 출제 설정이 저장되었습니다.', 'success');
        rerender();
      };

      container.querySelector('#btn-gen-quiz-now').onclick = () => {
        saveAutoForm(container.querySelector('#auto-quiz-form'));
        syncAutoMorningQuiz(state, true);
        saveState(state);
        showToast('선택한 단원의 새 아침활동 문제를 생성했습니다!', 'success');
        rerender();
      };
    } else {
      container.querySelector('#manual-quiz-form').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const opts = [
          fd.get('opt0').trim(),
          fd.get('opt1').trim(),
          fd.get('opt2').trim(),
          fd.get('opt3').trim(),
        ];
        const ansIdx = Number(fd.get('answer'));
        const customHint = String(fd.get('hint') || '').trim();
        mq.activeDate = today;
        mq.questions.push({
          id: generateId('mq'),
          question: fd.get('question').trim(),
          options: opts,
          answer: ansIdx,
          hint: customHint || `정답은 ${String(opts[ansIdx] || '').length}글자(또는 숫자)입니다.`,
        });
        saveState(state);
        showToast('문제가 추가되었습니다.', 'success');
        rerender();
      };
    }

    container.querySelectorAll('.del-quiz-q-btn').forEach((btn) => {
      btn.onclick = () => {
        mq.questions = mq.questions.filter((q) => q.id !== btn.dataset.id);
        saveState(state);
        showToast('문제가 삭제되었습니다.');
        rerender();
      };
    });
  }

  function renderSettings() {
    const f = state.settings.features;
    container.innerHTML = `
      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">⚙️ 학급 기본 설정</h3>
          </div>
          <form id="class-settings-form">
            <div class="form-group">
              <label class="form-label">학급명</label>
              <input class="input" name="className" value="${state.settings.className}" required />
            </div>
            <div class="grid grid-3" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">학급 코드</label>
                <input class="input" name="classCode" value="${state.settings.classCode}" required />
              </div>
              <div class="form-group">
                <label class="form-label">화폐 단위</label>
                <input class="input" name="currencyUnit" value="${state.settings.currencyUnit}" required />
              </div>
              <div class="form-group">
                <label class="form-label">교사 PIN</label>
                <input class="input" name="teacherPin" value="${state.settings.teacherPin}" maxlength="4" required />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">다음 월급일</label>
              <input class="input" type="date" name="nextPayday" value="${state.settings.nextPayday}" required />
            </div>
            <button class="btn btn-primary" type="submit">설정 저장</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🎛️ 기능 ON / OFF (모듈 제어)</h3>
          </div>
          <p class="text-muted" style="font-size:13px; margin-top:0;">
            학급 운영 단계에 따라 기능을 켜거나 끌 수 있습니다. 끈 기능은 학생 화면 메뉴에서 즉시 숨겨집니다.
          </p>
          <div class="toggle-row">
            <div>
              <strong>용용장터 (학급 상점)</strong>
              <div class="text-muted" style="font-size:12px;">장터 오픈/마감 제어 (OFF 시 학생 메뉴 숨김)</div>
            </div>
            <label class="switch">
              <input type="checkbox" class="feat-toggle" data-key="store" ${f.store !== false ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="toggle-row">
            <div>
              <strong>아침활동</strong>
              <div class="text-muted" style="font-size:12px;">아침활동 문제 풀이 및 완료 보상 지급</div>
            </div>
            <label class="switch">
              <input type="checkbox" class="feat-toggle" data-key="morningQuiz" ${f.morningQuiz !== false ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="toggle-row">
            <div>
              <strong>예·적금 기능</strong>
              <div class="text-muted" style="font-size:12px;">정기예금 가입 및 만기 이자 정산</div>
            </div>
            <label class="switch">
              <input type="checkbox" class="feat-toggle" data-key="savings" ${f.savings ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="toggle-row">
            <div>
              <strong>학급 주식시장</strong>
              <div class="text-muted" style="font-size:12px;">주간/회차별 모의 투자 및 뉴스 공시</div>
            </div>
            <label class="switch">
              <input type="checkbox" class="feat-toggle" data-key="stocks" ${f.stocks ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="toggle-row">
            <div>
              <strong>학생 간 P2P 송금</strong>
              <div class="text-muted" style="font-size:12px;">친구에게 직접 화폐 이체 허용</div>
            </div>
            <label class="switch">
              <input type="checkbox" class="feat-toggle" data-key="p2p" ${f.p2p ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="toggle-row">
            <div>
              <strong>학급 경매</strong>
              <div class="text-muted" style="font-size:12px;">특별 보상 경매 입찰 및 낙찰 (OFF 시 학생 메뉴 숨김)</div>
            </div>
            <label class="switch">
              <input type="checkbox" class="feat-toggle" data-key="auction" ${f.auction !== false ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="toggle-row">
            <div>
              <strong>학생 공무원 권한 위임</strong>
              <div class="text-muted" style="font-size:12px;">은행원·장터 매니저 등 1인 1역 보조 업무 메뉴 활성화</div>
            </div>
            <label class="switch">
              <input type="checkbox" class="feat-toggle" data-key="delegation" ${f.delegation !== false ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="toggle-row">
            <div>
              <strong>학기 말 경제 리포트</strong>
              <div class="text-muted" style="font-size:12px;">교사·학생 경제 활동 요약 리포트 메뉴 표시</div>
            </div>
            <label class="switch">
              <input type="checkbox" class="feat-toggle" data-key="reports" ${f.reports !== false ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="mt-16" style="border-top:1px solid var(--border); padding-top:16px;">
            <h4 style="margin:0 0 10px; font-size:14px;">💾 데이터 백업 및 초기화</h4>
            <div class="flex-row">
              <button class="btn btn-outline" id="btn-export-json">JSON 백업 내보내기</button>
              <label class="btn btn-outline" style="cursor:pointer;">
                JSON 복원 가져오기
                <input type="file" id="input-import-json" accept=".json" style="display:none;" />
              </label>
              <button class="btn btn-rose" id="btn-reset-demo">데모 데이터 초기화</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#class-settings-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.settings.className = fd.get('className').trim();
      state.settings.classCode = fd.get('classCode').trim();
      state.settings.currencyUnit = fd.get('currencyUnit').trim();
      state.settings.teacherPin = fd.get('teacherPin').trim();
      state.settings.nextPayday = fd.get('nextPayday');
      saveState(state);
      showToast('학급 설정이 저장되었습니다.', 'success');
      rerender();
    };

    container.querySelectorAll('.feat-toggle').forEach((chk) => {
      chk.onchange = () => {
        state.settings.features[chk.dataset.key] = chk.checked;
        saveState(state);
        showToast('기능 설정이 변경되었습니다.', 'success');
        rerender();
      };
    });

    container.querySelector('#btn-export-json').onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `class_economy_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };

    container.querySelector('#input-import-json').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed.settings || !parsed.students) throw new Error('올바른 백업 파일이 아닙니다.');
          saveState(parsed);
          showToast('데이터가 성공적으로 복원되었습니다!', 'success');
          window.location.reload();
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
      reader.readAsText(file);
    };

    container.querySelector('#btn-reset-demo').onclick = () => {
      if (confirm('모든 데이터를 초기 데모 상태로 되돌릴까요?')) {
        resetState();
        window.location.reload();
      }
    };
  }
}

CE.renderTeacherView = renderTeacherView;
})(window.ClassEconomy);
