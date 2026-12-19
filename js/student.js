(function (CE) {
const {
  executeTransfer,
  formatCurrency,
  formatDateTime,
  generateId,
  saveState,
  computeStudentReport,
} = CE.store;

function renderStudentView(container, ctx) {
  const { state, student, tab, showToast, rerender } = ctx;
  const unit = state.settings.currencyUnit;
  const features = state.settings.features;

  const myRole = state.roles.find((r) => r.id === student.roleId);
  const mySavings = state.savingsAccounts
    .filter((a) => a.studentId === student.id && a.status === 'ACTIVE')
    .reduce((sum, a) => sum + a.principal, 0);
  const myStockValue = state.stockHoldings
    .filter((h) => h.studentId === student.id && h.shares > 0)
    .reduce((sum, h) => {
      const stk = state.stocks.find((s) => s.id === h.stockId);
      return sum + (stk ? stk.price * h.shares : 0);
    }, 0);
  const netWorth = student.balance + mySavings + myStockValue;

  if (tab === 'wallet') {
    renderWallet();
  } else if (tab === 'quiz') {
    renderMorningQuiz();
  } else if (tab === 'store') {
    renderStore();
  } else if (tab === 'auction') {
    renderAuction();
  } else if (tab === 'finance') {
    renderFinance();
  } else if (tab === 'officer') {
    renderOfficer();
  } else if (tab === 'reports') {
    renderStudentReport();
  } else if (tab === 'economy') {
    renderEconomy();
  }

  function renderWallet() {
    const myTxs = state.transactions.filter(
      (tx) => !tx.cancelled && (tx.fromId === student.id || tx.toId === student.id)
    );
    const recentSinceLastVisit = myTxs.filter(
      (tx) => !student.lastVisitedAt || new Date(tx.createdAt) > new Date(student.lastVisitedAt)
    );
    const netChangeSinceLast = recentSinceLastVisit.reduce((sum, tx) => {
      return sum + (tx.toId === student.id ? tx.amount : -tx.amount);
    }, 0);

    const myPayslips = state.payslips.filter((p) => p.studentId === student.id);
    const daysToPayday = Math.max(
      0,
      Math.ceil((new Date(state.settings.nextPayday) - new Date()) / 86400000)
    );

    container.innerHTML = `
      <div class="summary-banner">
        <div>
          <h3>👋 안녕하세요, ${student.number}번 ${student.name}님!</h3>
          <p>
            지난 확인 이후 새로운 거래가 <strong>${recentSinceLastVisit.length}건</strong> 있습니다.
            (순변동: <strong>${netChangeSinceLast >= 0 ? `+${netChangeSinceLast}` : netChangeSinceLast} ${unit}</strong>)
          </p>
        </div>
        <button class="btn btn-outline" id="btn-mark-visited" style="background:rgba(255,255,255,0.16); color:#fff; border-color:rgba(255,255,255,0.4);">
          확인 완료 (알림 지우기)
        </button>
      </div>

      <div class="grid grid-4 mb-16">
        <div class="card">
          <div class="stat-label">총 순자산</div>
          <div class="stat-value text-emerald">${formatCurrency(netWorth, unit)}</div>
          <div class="stat-sub">현금 + 예금 + 주식 평가액</div>
        </div>
        <div class="card">
          <div class="stat-label">사용 가능 현금</div>
          <div class="stat-value">${formatCurrency(student.balance, unit)}</div>
          <div class="stat-sub">입출금 통장 잔액</div>
        </div>
        <div class="card">
          <div class="stat-label">내 1인 1역</div>
          <div class="stat-value" style="font-size:19px;">${myRole ? myRole.name : '미배정'}</div>
          <div class="stat-sub">${myRole ? `기본 월급 ${formatCurrency(myRole.salary, unit)}` : '선생님 배정 대기'}</div>
        </div>
        <div class="card">
          <div class="stat-label">다음 월급일</div>
          <div class="stat-value">D-${daysToPayday}</div>
          <div class="stat-sub">${state.settings.nextPayday}</div>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🧾 내 디지털 월급 명세서</h3>
          </div>
          ${
            myPayslips.length === 0
              ? `<p class="text-muted" style="font-size:13px;">아직 발행된 월급 명세서가 없습니다.</p>`
              : myPayslips.slice(0, 3).map((p) => `
                <div style="border:1px solid var(--border); border-radius:10px; padding:12px; margin-bottom:10px; background:var(--surface-alt);">
                  <div class="flex-row" style="justify-content:space-between; margin-bottom:6px;">
                    <strong>${p.month} 월급 명세서 (${p.roleName})</strong>
                    <span class="badge badge-emerald">실수령 ${formatCurrency(p.net, unit)}</span>
                  </div>
                  <div class="text-muted" style="font-size:12px;">
                    기본급 ${formatCurrency(p.base, unit)} + 보너스 ${p.bonus} - 감봉 ${p.penalty} - 소득세 ${p.tax}
                  </div>
                </div>
              `).join('')
          }

          ${
            features.p2p
              ? `
            <div class="mt-16" style="border-top:1px solid var(--border); padding-top:14px;">
              <h4 style="margin:0 0 10px; font-size:14px;">💸 친구에게 송금하기</h4>
              <form id="p2p-form" class="grid grid-3" style="gap:8px;">
                <select class="select" name="toId" required>
                  ${state.students
                    .filter((s) => s.id !== student.id)
                    .map((s) => `<option value="${s.id}">${s.number}번 ${s.name}</option>`)
                    .join('')}
                </select>
                <input class="input" type="number" name="amount" placeholder="금액" min="1" required />
                <input class="input" name="reason" placeholder="이체 사유" required />
                <button class="btn btn-primary" type="submit" style="grid-column:1 / -1;">송금하기</button>
              </form>
            </div>
          `
              : ''
          }
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📒 최근 입출금 내역</h3>
          </div>
          <div class="table-wrap" style="max-height:320px; overflow-y:auto;">
            <table>
              <thead><tr><th>일시</th><th>내용</th><th class="text-right">금액</th></tr></thead>
              <tbody>
                ${
                  myTxs.length === 0
                    ? '<tr><td colspan="3" class="text-muted">거래 내역이 없습니다.</td></tr>'
                    : myTxs.slice(0, 15).map((tx) => {
                        const isIn = tx.toId === student.id;
                        return `
                          <tr>
                            <td>${formatDateTime(tx.createdAt)}</td>
                            <td>
                              ${tx.reason}
                              <div class="text-muted" style="font-size:11px;">${isIn ? `보낸이: ${tx.fromName}` : `받는이: ${tx.toName}`}</div>
                            </td>
                            <td class="text-right ${isIn ? 'text-emerald' : 'text-rose'}">
                              ${isIn ? '+' : '-'}${formatCurrency(tx.amount, unit)}
                            </td>
                          </tr>`;
                      }).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#btn-mark-visited').onclick = () => {
      student.lastVisitedAt = new Date().toISOString();
      saveState(state);
      showToast('확인 완료! 다음 방문 시 새로운 변동만 알려드릴게요.', 'success');
      rerender();
    };

    const p2pForm = container.querySelector('#p2p-form');
    if (p2pForm) {
      p2pForm.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          executeTransfer(state, {
            type: 'P2P',
            fromId: student.id,
            toId: fd.get('toId'),
            amount: Number(fd.get('amount')),
            reason: fd.get('reason').trim(),
          });
          showToast('송금이 완료되었습니다!', 'success');
          rerender();
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    }
  }

  function renderStore() {
    const myCoupons = state.coupons.filter((c) => c.studentId === student.id);

    container.innerHTML = `
      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🛒 용용장터 (보유 현금: ${formatCurrency(student.balance, unit)})</h3>
          </div>
          <div class="grid" style="gap:10px;">
            ${state.storeItems.map((item) => `
              <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; border:1px solid var(--border); border-radius:10px;">
                <div>
                  <strong>${item.name}</strong> <span class="badge badge-gray">남은 재고 ${item.stock}개</span>
                  <div class="text-muted" style="font-size:12px;">${item.description}</div>
                </div>
                <button class="btn btn-primary buy-item-btn" data-id="${item.id}" ${item.stock <= 0 || student.balance < item.price ? 'disabled' : ''}>
                  ${formatCurrency(item.price, unit)} 구매
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🎟️ 내 쿠폰함</h3>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>쿠폰명</th><th>구매일</th><th>상태</th></tr></thead>
              <tbody>
                ${
                  myCoupons.length === 0
                    ? '<tr><td colspan="3" class="text-muted">보유한 쿠폰이 없습니다.</td></tr>'
                    : myCoupons.map((cp) => `
                      <tr>
                        <td><strong>${cp.itemName}</strong></td>
                        <td>${formatDateTime(cp.purchasedAt)}</td>
                        <td>
                          <span class="badge ${cp.status === 'UNUSED' ? 'badge-emerald' : 'badge-gray'}">
                            ${cp.status === 'UNUSED' ? '사용 가능 (선생님께 보여주세요)' : '사용 완료'}
                          </span>
                        </td>
                      </tr>
                    `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.buy-item-btn').forEach((btn) => {
      btn.onclick = () => {
        const item = state.storeItems.find((i) => i.id === btn.dataset.id);
        if (!item || item.stock <= 0) return;
        try {
          executeTransfer(state, {
            type: 'STORE',
            fromId: student.id,
            toId: 'TREASURY',
            amount: item.price,
            reason: `[용용장터 구매] ${item.name}`,
          });
          item.stock -= 1;
          state.coupons.unshift({
            id: generateId('cpn'),
            studentId: student.id,
            itemId: item.id,
            itemName: item.name,
            purchasedAt: new Date().toISOString(),
            status: 'UNUSED',
            usedAt: null,
          });
          saveState(state);
          showToast(`"${item.name}" 구매 완료! 쿠폰함을 확인하세요.`, 'success');
          rerender();
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    });
  }

  function renderFinance() {
    const myAccounts = state.savingsAccounts.filter((a) => a.studentId === student.id);

    container.innerHTML = `
      ${
        features.savings
          ? `
        <div class="card mb-16">
          <div class="card-header">
            <h3 class="card-title">🐷 예·적금 가입 (보유 현금: ${formatCurrency(student.balance, unit)})</h3>
          </div>
          <div class="grid grid-2">
            <div>
              <h4 style="margin:0 0 10px; font-size:14px;">가입 가능한 예금 상품</h4>
              ${state.savingsProducts.map((sp) => `
                <form class="join-savings-form" data-id="${sp.id}" style="border:1px solid var(--border); border-radius:10px; padding:12px; margin-bottom:10px;">
                  <div class="flex-row" style="justify-content:space-between; margin-bottom:8px;">
                    <strong>${sp.name}</strong>
                    <span class="badge badge-emerald">이자 ${sp.rate}% / ${sp.periodDays}일</span>
                  </div>
                  <div class="flex-row">
                    <input class="input" type="number" name="amount" min="${sp.minAmount}" max="${Math.min(sp.maxAmount, student.balance)}" placeholder="${sp.minAmount}~${sp.maxAmount}" required style="flex:1;" />
                    <button class="btn btn-primary" type="submit">가입하기</button>
                  </div>
                </form>
              `).join('')}
            </div>
            <div>
              <h4 style="margin:0 0 10px; font-size:14px;">내 예금 통장</h4>
              <table>
                <thead><tr><th>상품명</th><th class="text-right">원금</th><th>상태</th><th>관리</th></tr></thead>
                <tbody>
                  ${
                    myAccounts.length === 0
                      ? '<tr><td colspan="4" class="text-muted">가입한 예금이 없습니다.</td></tr>'
                      : myAccounts.map((acc) => `
                        <tr>
                          <td>${acc.productName} (${acc.rate}%)</td>
                          <td class="text-right">${formatCurrency(acc.principal, unit)}</td>
                          <td><span class="badge ${acc.status === 'ACTIVE' ? 'badge-indigo' : 'badge-gray'}">${acc.status === 'ACTIVE' ? '운용중' : acc.status === 'MATURED' ? '만기완료' : '해지됨'}</span></td>
                          <td>
                            ${
                              acc.status === 'ACTIVE'
                                ? `<button class="btn btn-sm btn-outline cancel-sav-btn" data-id="${acc.id}">중도해지</button>`
                                : '-'
                            }
                          </td>
                        </tr>
                      `).join('')
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `
          : ''
      }

      ${
        features.stocks
          ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📈 학급 주식시장 (주간 시세)</h3>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>종목</th><th class="text-right">현재가</th><th>내 보유</th><th>공시 뉴스</th><th>매수 / 매도</th></tr></thead>
              <tbody>
                ${state.stocks.map((stk) => {
                  const holding = state.stockHoldings.find((h) => h.studentId === student.id && h.stockId === stk.id);
                  const shares = holding ? holding.shares : 0;
                  const diff = stk.price - stk.prevPrice;
                  return `
                    <tr>
                      <td><strong>${stk.name}</strong> <span class="badge badge-indigo">${stk.ticker}</span></td>
                      <td class="text-right">
                        <strong>${formatCurrency(stk.price, unit)}</strong>
                        <div class="${diff >= 0 ? 'text-emerald' : 'text-rose'}" style="font-size:11px;">${diff >= 0 ? `+${diff}` : diff}</div>
                      </td>
                      <td>
                        <strong>${shares}주</strong>
                        ${shares > 0 ? `<div class="text-muted" style="font-size:11px;">평단 ${holding.avgPrice}</div>` : ''}
                      </td>
                      <td style="white-space:normal; max-width:240px; font-size:12px;">${stk.news}</td>
                      <td>
                        <div class="flex-row">
                          <button class="btn btn-sm btn-emerald buy-stk-btn" data-id="${stk.id}">1주 매수</button>
                          <button class="btn btn-sm btn-rose sell-stk-btn" data-id="${stk.id}" ${shares <= 0 ? 'disabled' : ''}>1주 매도</button>
                        </div>
                      </td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `
          : ''
      }
    `;

    container.querySelectorAll('.join-savings-form').forEach((form) => {
      form.onsubmit = (e) => {
        e.preventDefault();
        const sp = state.savingsProducts.find((p) => p.id === form.dataset.id);
        const amt = Number(new FormData(e.target).get('amount'));
        try {
          executeTransfer(state, {
            type: 'SAVINGS_DEPOSIT',
            fromId: student.id,
            toId: 'TREASURY',
            amount: amt,
            reason: `[예금 가입] ${sp.name}`,
          });
          state.savingsAccounts.unshift({
            id: generateId('acc'),
            studentId: student.id,
            productId: sp.id,
            productName: sp.name,
            rate: sp.rate,
            principal: amt,
            createdAt: new Date().toISOString(),
            status: 'ACTIVE',
          });
          saveState(state);
          showToast(`"${sp.name}"에 가입했습니다!`, 'success');
          rerender();
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    });

    container.querySelectorAll('.cancel-sav-btn').forEach((btn) => {
      btn.onclick = () => {
        const acc = state.savingsAccounts.find((a) => a.id === btn.dataset.id);
        if (!acc || acc.status !== 'ACTIVE') return;
        executeTransfer(state, {
          type: 'SAVINGS_CANCEL',
          fromId: 'TREASURY',
          toId: student.id,
          amount: acc.principal,
          reason: `[예금 중도해지] ${acc.productName} (원금 반환)`,
        });
        acc.status = 'CANCELLED';
        saveState(state);
        showToast('중도 해지되어 원금이 입금되었습니다. (약정 이자 미지급)', 'success');
        rerender();
      };
    });

    container.querySelectorAll('.buy-stk-btn').forEach((btn) => {
      btn.onclick = () => {
        const stk = state.stocks.find((s) => s.id === btn.dataset.id);
        if (!stk) return;
        try {
          executeTransfer(state, {
            type: 'STOCK_BUY',
            fromId: student.id,
            toId: 'TREASURY',
            amount: stk.price,
            reason: `[주식 매수] ${stk.name} 1주`,
          });
          let h = state.stockHoldings.find((x) => x.studentId === student.id && x.stockId === stk.id);
          if (!h) {
            h = { studentId: student.id, stockId: stk.id, shares: 0, avgPrice: 0 };
            state.stockHoldings.push(h);
          }
          const totalCost = h.avgPrice * h.shares + stk.price;
          h.shares += 1;
          h.avgPrice = Math.round(totalCost / h.shares);
          saveState(state);
          showToast(`${stk.name} 1주 매수 완료!`, 'success');
          rerender();
        } catch (err) {
          showToast(err.message, 'error');
        }
      };
    });

    container.querySelectorAll('.sell-stk-btn').forEach((btn) => {
      btn.onclick = () => {
        const stk = state.stocks.find((s) => s.id === btn.dataset.id);
        const h = state.stockHoldings.find((x) => x.studentId === student.id && x.stockId === stk.id);
        if (!stk || !h || h.shares <= 0) return;
        executeTransfer(state, {
          type: 'STOCK_SELL',
          fromId: 'TREASURY',
          toId: student.id,
          amount: stk.price,
          reason: `[주식 매도] ${stk.name} 1주`,
        });
        h.shares -= 1;
        saveState(state);
        showToast(`${stk.name} 1주 매도 완료!`, 'success');
        rerender();
      };
    });
  }

  function renderEconomy() {
    container.innerHTML = `
      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🏛️ 우리 반 국고 (세금 모금함)</h3>
          </div>
          <div class="stat-value text-emerald mb-16">${formatCurrency(state.settings.treasuryBalance, unit)}</div>
          <p class="text-muted" style="font-size:13px;">
            우리가 낸 소득세(${state.settings.incomeTaxRate}%), 자리세, 상점 이용 금액이 모여 우리 반 공동 행사와 간식에 쓰입니다.
          </p>
          <h4 style="margin:16px 0 8px; font-size:14px;">세금 사용 내역</h4>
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

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📋 우리 반 1인 1역 & 월급 기준</h3>
          </div>
          <table>
            <thead><tr><th>역할명</th><th>하는 일</th><th class="text-right">월급</th></tr></thead>
            <tbody>
              ${state.roles.map((r) => `
                <tr>
                  <td><strong>${r.name}</strong></td>
                  <td style="white-space:normal; font-size:12px;">${r.description}</td>
                  <td class="text-right">${formatCurrency(r.salary, unit)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAuction() {
    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">🔨 학급 경매 (내 보유 현금: ${formatCurrency(student.balance, unit)})</h3>
        </div>
        ${
          state.auctions.length === 0
            ? '<p class="text-muted">현재 진행 중인 경매가 없습니다.</p>'
            : `<div class="grid grid-2" style="gap:12px;">
                ${state.auctions
                  .map((auc) => {
                    const bidder = state.students.find((s) => s.id === auc.highestBidderId);
                    const minBid = auc.highestBidderId ? auc.currentPrice + 50 : auc.startPrice;
                    const isMine = auc.highestBidderId === student.id;
                    return `
                      <div style="border:1px solid var(--border); border-radius:12px; padding:16px; background:var(--surface-alt);">
                        <div class="flex-row" style="justify-content:space-between; margin-bottom:6px;">
                          <strong>${auc.title}</strong>
                          <span class="badge ${auc.status === 'OPEN' ? 'badge-emerald' : 'badge-gray'}">${auc.status === 'OPEN' ? '입찰 진행중' : '낙찰 완료'}</span>
                        </div>
                        <p class="text-muted" style="font-size:12px; margin:0 0 10px;">${auc.description}</p>
                        <div style="font-size:13px; margin-bottom:10px;">
                          현재 최고가: <strong class="text-emerald">${formatCurrency(auc.currentPrice, unit)}</strong>
                          (${bidder ? (isMine ? '내가 최고 입찰자!' : `${bidder.number}번 ${bidder.name}`) : '아직 입찰자 없음'})
                        </div>
                        ${
                          auc.status === 'OPEN'
                            ? `<form class="student-bid-form flex-row" data-id="${auc.id}">
                                <input class="input" type="number" name="bidAmount" value="${minBid}" min="${minBid}" style="flex:1;" required />
                                <button class="btn btn-primary" type="submit" ${student.balance < minBid ? 'disabled' : ''}>입찰하기</button>
                              </form>`
                            : ''
                        }
                      </div>`;
                  })
                  .join('')}
              </div>`
        }
      </div>
    `;

    container.querySelectorAll('.student-bid-form').forEach((form) => {
      form.onsubmit = (e) => {
        e.preventDefault();
        const auc = state.auctions.find((a) => a.id === form.dataset.id);
        if (!auc || auc.status !== 'OPEN') return;
        const bidAmount = Number(new FormData(e.target).get('bidAmount'));
        const minBid = auc.highestBidderId ? auc.currentPrice + 50 : auc.startPrice;
        if (bidAmount < minBid) {
          showToast(`최소 ${formatCurrency(minBid, unit)} 이상 입찰해야 합니다.`, 'error');
          return;
        }
        if (student.balance < bidAmount) {
          showToast('보유 현금이 부족합니다.', 'error');
          return;
        }
        auc.currentPrice = bidAmount;
        auc.highestBidderId = student.id;
        saveState(state);
        showToast(`${formatCurrency(bidAmount, unit)}에 입찰했습니다!`, 'success');
        rerender();
      };
    });
  }

  function renderOfficer() {
    const perm = myRole ? myRole.permission : 'NONE';

    if (perm === 'STORE_MANAGER') {
      const unused = state.coupons.filter((c) => c.status === 'UNUSED');
      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🛡️ 장터 매니저 업무 — 미사용 쿠폰 사용 처리</h3>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>학생</th><th>쿠폰명</th><th>구매일</th><th>처리</th></tr></thead>
              <tbody>
                ${
                  unused.length === 0
                    ? '<tr><td colspan="4" class="text-muted">미사용 쿠폰이 없습니다.</td></tr>'
                    : unused
                        .map((cp) => {
                          const stu = state.students.find((s) => s.id === cp.studentId);
                          return `
                            <tr>
                              <td>${stu ? `${stu.number}번 ${stu.name}` : '-'}</td>
                              <td><strong>${cp.itemName}</strong></td>
                              <td>${formatDateTime(cp.purchasedAt)}</td>
                              <td><button class="btn btn-sm btn-primary officer-use-cpn-btn" data-id="${cp.id}">사용 완료</button></td>
                            </tr>`;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;
      container.querySelectorAll('.officer-use-cpn-btn').forEach((btn) => {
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
    } else if (perm === 'BANKER') {
      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🛡️ 학급 은행원 업무 — 우리 반 예금·현금 현황</h3>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>번호/이름</th><th class="text-right">현금 잔액</th><th class="text-right">운용 중 예금</th></tr></thead>
              <tbody>
                ${state.students
                  .slice()
                  .sort((a, b) => a.number - b.number)
                  .map((s) => {
                    const sav = state.savingsAccounts
                      .filter((a) => a.studentId === s.id && a.status === 'ACTIVE')
                      .reduce((sum, a) => sum + a.principal, 0);
                    return `
                      <tr>
                        <td><strong>${s.number}번 ${s.name}</strong></td>
                        <td class="text-right">${formatCurrency(s.balance, unit)}</td>
                        <td class="text-right text-emerald">${formatCurrency(sav, unit)}</td>
                      </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (perm === 'TAX_OFFICER') {
      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🛡️ 세무서장 업무 — 국고 및 학생 잔액 점검</h3>
          </div>
          <p class="text-muted" style="font-size:13px;">
            현재 국고 잔액: <strong class="text-emerald">${formatCurrency(state.settings.treasuryBalance, unit)}</strong> ·
            소득세율: <strong>${state.settings.incomeTaxRate}%</strong> ·
            자리세: <strong>${formatCurrency(state.settings.fixedTaxAmount, unit)}</strong>
          </p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>번호/이름</th><th class="text-right">현재 잔액</th><th>상태</th></tr></thead>
              <tbody>
                ${state.students
                  .slice()
                  .sort((a, b) => a.number - b.number)
                  .map((s) => `
                    <tr>
                      <td><strong>${s.number}번 ${s.name}</strong></td>
                      <td class="text-right">${formatCurrency(s.balance, unit)}</td>
                      <td><span class="badge ${s.balance < state.settings.fixedTaxAmount ? 'badge-rose' : 'badge-emerald'}">${s.balance < state.settings.fixedTaxAmount ? '잔액 부족 주의' : '정상'}</span></td>
                    </tr>
                  `)
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = `<div class="card text-muted">위임된 공무원 권한이 없습니다.</div>`;
    }
  }

  function renderStudentReport() {
    const rep = computeStudentReport(state, student);
    container.innerHTML = `
      <div class="grid grid-4 mb-16">
        <div class="card">
          <div class="stat-label">누적 월급 실수령액</div>
          <div class="stat-value text-emerald">${formatCurrency(rep.totalSalary, unit)}</div>
          <div class="stat-sub">1인 1역 근로 소득</div>
        </div>
        <div class="card">
          <div class="stat-label">총 납부 세금</div>
          <div class="stat-value">${formatCurrency(rep.totalTax, unit)}</div>
          <div class="stat-sub">소득세 + 자리세 합계</div>
        </div>
        <div class="card">
          <div class="stat-label">장터·경매 소비</div>
          <div class="stat-value text-rose">${formatCurrency(rep.totalSpent, unit)}</div>
          <div class="stat-sub">용용장터 및 경매 지출</div>
        </div>
        <div class="card">
          <div class="stat-label">현재 총 순자산</div>
          <div class="stat-value">${formatCurrency(rep.netWorth, unit)}</div>
          <div class="stat-sub">현금 ${formatCurrency(student.balance, unit)} + 예금·주식 ${formatCurrency(rep.savingsPrincipal + rep.stockValue, unit)}</div>
        </div>
      </div>
    `;
  }

  function renderMorningQuiz() {
    const mq = state.morningQuiz;
    const today = mq.activeDate || new Date().toISOString().slice(0, 10);
    const completionReward = mq.completionReward ?? 150;
    const alreadyDone = state.quizSubmissions.find(
      (s) => s.date === today && s.studentId === student.id
    );

    if (alreadyDone) {
      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🌅 오늘의 아침활동 (${today})</h3>
            <span class="badge badge-emerald">모두 완료</span>
          </div>
          <p style="font-size:15px;">
            오늘 <strong>${alreadyDone.totalCount}문제</strong>를 모두 해결해
            완료 보상 <strong class="text-emerald">+${formatCurrency(alreadyDone.earned, unit)}</strong>를 받았습니다!
          </p>
          <p class="text-muted" style="font-size:13px; margin-bottom:0;">
            내일 아침활동 시간에 새로운 문제로 다시 만나요!
          </p>
        </div>
      `;
      return;
    }

    const progKey = `${today}_${student.id}`;
    if (!state.quizProgress) state.quizProgress = {};
    if (!state.quizProgress[progKey]) {
      state.quizProgress[progKey] = { attempts: {}, solved: {} };
    }
    const prog = state.quizProgress[progKey];
    const solvedCount = mq.questions.filter((q) => prog.solved[q.id]).length;

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🌅 오늘의 아침활동 (${today})</h3>
            <div class="text-muted" style="font-size:12px;">모든 문제를 맞히면 완료 보상 <strong>${formatCurrency(completionReward, unit)}</strong>이 지급됩니다. (틀리면 다시 도전 가능 · 3번 실패 시 힌트 제공)</div>
          </div>
          <span class="badge badge-indigo">진행 ${solvedCount} / ${mq.questions.length}</span>
        </div>
        ${
          mq.questions.length === 0
            ? '<p class="text-muted">아직 오늘의 아침활동 문제가 등록되지 않았습니다.</p>'
            : mq.questions
                .map((q, idx) => {
                  const isSolved = Boolean(prog.solved[q.id]);
                  const failCount = prog.attempts[q.id] || 0;
                  const showHint = !isSolved && failCount >= 3;
                  return `
                    <form class="quiz-item-form" data-id="${q.id}" style="border:1px solid ${isSolved ? '#10b981' : 'var(--border)'}; border-radius:12px; padding:14px; margin-bottom:12px; background:${isSolved ? 'var(--emerald-soft)' : 'var(--surface-alt)'};">
                      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
                        <strong>Q${idx + 1}. ${q.question}</strong>
                        ${
                          isSolved
                            ? '<span class="badge badge-emerald">✅ 정답</span>'
                            : failCount > 0
                              ? `<span class="badge badge-amber">오답 ${failCount}회 (다시 도전!)</span>`
                              : '<span class="badge badge-gray">미완료</span>'
                        }
                      </div>
                      ${
                        isSolved
                          ? `<div class="text-emerald" style="font-size:13px;">정답: ${q.options[q.answer]}</div>`
                          : `
                            <div class="grid grid-2" style="gap:8px; margin-bottom:10px;">
                              ${q.options
                                .map(
                                  (opt, oIdx) => `
                                <label style="display:flex; align-items:center; gap:8px; padding:9px 12px; background:var(--surface); border:1px solid var(--border); border-radius:8px; cursor:pointer; font-size:13px;">
                                  <input type="radio" name="choice" value="${oIdx}" required />
                                  <span>${opt}</span>
                                </label>`
                                )
                                .join('')}
                            </div>
                            ${
                              showHint
                                ? `<div style="padding:8px 12px; border-radius:8px; background:var(--amber-soft); color:var(--amber); font-size:12px; font-weight:600; margin-bottom:10px;">
                                    💡 힌트: ${q.hint || `정답은 ${String(q.options[q.answer] || '').length}글자(또는 숫자)입니다.`}
                                  </div>`
                                : ''
                            }
                            <button class="btn btn-sm btn-primary" type="submit">정답 확인</button>
                          `
                      }
                    </form>`;
                })
                .join('')
        }
      </div>
    `;

    container.querySelectorAll('.quiz-item-form').forEach((form) => {
      form.onsubmit = (e) => {
        e.preventDefault();
        const qId = form.dataset.id;
        const q = mq.questions.find((x) => x.id === qId);
        if (!q || prog.solved[qId]) return;

        const picked = Number(new FormData(e.target).get('choice'));
        if (picked === q.answer) {
          prog.solved[qId] = true;
          const nowSolved = mq.questions.filter((item) => prog.solved[item.id]).length;
          if (nowSolved === mq.questions.length) {
            executeTransfer(state, {
              type: 'MORNING_QUIZ',
              fromId: 'TREASURY',
              toId: student.id,
              amount: completionReward,
              reason: `[아침활동 완료] ${mq.questions.length}문제 모두 해결`,
            });
            state.quizSubmissions.unshift({
              date: today,
              studentId: student.id,
              correctCount: mq.questions.length,
              totalCount: mq.questions.length,
              earned: completionReward,
              submittedAt: new Date().toISOString(),
            });
            saveState(state);
            showToast(`모든 문제를 풀었습니다! 완료 보상 +${formatCurrency(completionReward, unit)} 지급!`, 'success');
          } else {
            saveState(state);
            showToast(`정답입니다! (${nowSolved}/${mq.questions.length})`, 'success');
          }
          rerender();
        } else {
          prog.attempts[qId] = (prog.attempts[qId] || 0) + 1;
          saveState(state);
          if (prog.attempts[qId] === 3) {
            showToast('3번 틀렸어요! 문제 아래에 힌트가 열렸습니다.', 'info');
          } else {
            showToast(`아쉬워요! 다시 한번 풀어보세요. (${prog.attempts[qId]}회 시도)`, 'error');
          }
          rerender();
        }
      };
    });
  }
}

CE.renderStudentView = renderStudentView;
})(window.ClassEconomy);
