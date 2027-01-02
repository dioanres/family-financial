export interface AccountOwnership {
  isPersonal: boolean;
  userId: string | null;
  familyId: string | null;
}

export interface RequesterScope {
  userId: string | null;
  familyId: string | null;
}

// Akun pribadi hanya milik userId; akun keluarga hanya milik familyId.
export function canAccessAccount(account: AccountOwnership, requester: RequesterScope): boolean {
  if (account.isPersonal) return requester.userId !== null && account.userId === requester.userId;
  return requester.familyId !== null && account.familyId === requester.familyId;
}
