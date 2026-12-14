"use client";

import { useState, useMemo, useCallback } from "react";
import { userService } from "@/services/userService";
import { notify } from "@/lib/toast";
import type {
  AdminRecord,
  UserRecord,
  UnifiedAccountRow,
  UserFormPayload,
  DepartmentOption,
  PositionOption,
} from "./types";
import UsersHeaderBar from "./UsersHeaderBar";
import UsersFilterBar, {
  type UserRoleFilterTab,
  type UserStatusFilter,
} from "./UsersFilterBar";
import UsersTable from "./UsersTable";
import UserFormModal from "./UserFormModal";
import DeleteUserModal from "./DeleteUserModal";
import PersonDbResyncModal from "@/components/admin/common/PersonDbResyncModal";

export interface UsersWorkspaceProps {
  initialAdmins: AdminRecord[];
  initialUsers: UserRecord[];
  departments: DepartmentOption[];
  positions: PositionOption[];
  currentAdminId: string;
}

export default function UsersWorkspace({
  initialAdmins,
  initialUsers,
  departments,
  positions,
  currentAdminId,
}: UsersWorkspaceProps) {
  const [admins, setAdmins] = useState<AdminRecord[]>(initialAdmins);
  const [users, setUsers] = useState<UserRecord[]>(initialUsers);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepId, setSelectedDepId] = useState("");
  const [roleTab, setRoleTab] = useState<UserRoleFilterTab>("ALL");
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] =
    useState<UnifiedAccountRow | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formServerError, setFormServerError] = useState("");

  const [resyncModalOpen, setResyncModalOpen] = useState(false);

  const [deletingAccount, setDeletingAccount] =
    useState<UnifiedAccountRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLatestAccounts = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const data = await userService.getAccounts();
      setAdmins(data.admins);
      setUsers(data.users);
    } catch (err) {
      notify.error({
        title: "รีเฟรชข้อมูลไม่สำเร็จ",
        description:
          err instanceof Error
            ? err.message
            : "ไม่สามารถดึงข้อมูลล่าสุดจากเซิร์ฟเวอร์ได้",
      });
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const unifiedRows = useMemo<UnifiedAccountRow[]>(() => {
    const adminRows: UnifiedAccountRow[] = admins.map((a) => ({
      id: a.id,
      accountTable: "ADMIN",
      ac_cid: null,
      username: a.username,
      providerId: null,
      ac_pname: null,
      ac_fname: null,
      ac_lname: null,
      fullName: a.fullName,
      ac_phone_number: null,
      email: a.email,
      dep_id: null,
      dep_name: "ผู้ดูแลระบบสารสนเทศ",
      ps_id: null,
      ps_name: "Administrator",
      authType: "LOCAL",
      isActive: a.isActive,
      bookingCount: 0,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt || a.createdAt,
    }));

    const userRows: UnifiedAccountRow[] = users.map((u) => ({
      id: u.id,
      accountTable: "USER",
      ac_cid: u.ac_cid,
      username: u.username,
      providerId: u.providerId,
      ac_pname: u.ac_pname,
      ac_fname: u.ac_fname,
      ac_lname: u.ac_lname,
      fullName: u.fullName,
      ac_phone_number: u.ac_phone_number,
      email: u.email,
      dep_id: u.dep_id,
      dep_name: u.department?.dep_name || u.hnameTh || null,
      ps_id: u.ps_id,
      ps_name: u.positionRef?.ps_name || u.position || null,
      authType: u.authType,
      isActive: u.isActive,
      bookingCount: u._count?.bookings ?? 0,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt || u.createdAt,
    }));

    return [...adminRows, ...userRows];
  }, [admins, users]);

  const stats = useMemo(() => {
    const localUserCount = users.filter((u) => u.authType === "LOCAL").length;
    const providerUserCount = users.filter(
      (u) => u.authType === "PROVIDER_ID",
    ).length;
    return {
      totalAll: admins.length + users.length,
      adminCount: admins.length,
      localUserCount,
      providerUserCount,
    };
  }, [admins, users]);

  const filteredRows = useMemo(() => {
    return unifiedRows.filter((row) => {
      if (roleTab === "ADMIN" && row.accountTable !== "ADMIN") return false;
      if (
        roleTab === "USER_LOCAL" &&
        (row.accountTable !== "USER" || row.authType !== "LOCAL")
      ) {
        return false;
      }
      if (
        roleTab === "USER_PROVIDER" &&
        (row.accountTable !== "USER" || row.authType !== "PROVIDER_ID")
      ) {
        return false;
      }
      if (statusFilter === "ACTIVE" && !row.isActive) return false;
      if (statusFilter === "INACTIVE" && row.isActive) return false;
      if (selectedDepId && String(row.dep_id ?? "") !== selectedDepId) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCid = (row.ac_cid || "").toLowerCase().includes(q);
        const matchUser = (row.username || "").toLowerCase().includes(q);
        const matchName = row.fullName.toLowerCase().includes(q);
        const matchPhone = (row.ac_phone_number || "")
          .toLowerCase()
          .includes(q);
        const matchDept = (row.dep_name || "").toLowerCase().includes(q);
        const matchPos = (row.ps_name || "").toLowerCase().includes(q);
        if (
          !matchCid &&
          !matchUser &&
          !matchName &&
          !matchPhone &&
          !matchDept &&
          !matchPos
        ) {
          return false;
        }
      }
      return true;
    });
  }, [unifiedRows, roleTab, statusFilter, selectedDepId, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safeCurrentPage, pageSize]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(selectedDepId) ||
    roleTab !== "ALL" ||
    statusFilter !== "ALL";

  const handleToggleStatus = async (row: UnifiedAccountRow) => {
    const key = `${row.accountTable}-${row.id}`;
    try {
      setProcessingId(key);
      const nextActive = !row.isActive;
      const data = await userService.updateAccount(row.id, {
        accountTable: row.accountTable,
        isActive: nextActive,
      });

      if (data.accountTable === "ADMIN") {
        setAdmins((prev) => [
          data.record as AdminRecord,
          ...prev.filter((a) => a.id !== row.id),
        ]);
      } else {
        setUsers((prev) => [
          data.record as UserRecord,
          ...prev.filter((u) => u.id !== row.id),
        ]);
      }
      setCurrentPage(1);

      notify.updated({
        title: nextActive ? "เปิดใช้งานบัญชีแล้ว" : "ระงับสิทธิ์บัญชีแล้ว",
        description: `${row.fullName} (${row.ac_cid || row.username || ""})`,
        toastId: `toggle-user-${row.id}`,
      });
    } catch (err) {
      notify.error({
        title: "เปลี่ยนสถานะไม่สำเร็จ",
        description:
          err instanceof Error
            ? err.message
            : "เกิดข้อผิดพลาดในการเปลี่ยนสถานะ",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleFormSubmit = async (
    payload: UserFormPayload,
    editId?: string,
  ) => {
    try {
      setIsSubmittingForm(true);
      setFormServerError("");

      if (editId) {
        const accountTable =
          editingAccount?.accountTable || payload.targetTable;
        const data = await userService.updateAccount(editId, {
          ...payload,
          accountTable,
        });

        if (data.accountTable === "ADMIN") {
          setAdmins((prev) => [
            data.record as AdminRecord,
            ...prev.filter((a) => a.id !== editId),
          ]);
        } else {
          setUsers((prev) => [
            data.record as UserRecord,
            ...prev.filter((u) => u.id !== editId),
          ]);
        }

        notify.updated({
          title: "แก้ไขข้อมูลผู้ใช้งานสำเร็จ",
          description: `อัปเดต "${payload.fullName}" เรียบร้อยแล้ว`,
        });
      } else {
        const data = await userService.createAccount(payload);

        if (data.accountTable === "ADMIN") {
          setAdmins((prev) => [data.record as AdminRecord, ...prev]);
        } else {
          setUsers((prev) => [data.record as UserRecord, ...prev]);
        }

        notify.created({
          title: "เพิ่มผู้ใช้งานใหม่สำเร็จ",
          description: `บันทึก "${payload.fullName}" เข้าสู่ระบบแล้ว`,
        });
      }

      setCurrentPage(1);
      setFormModalOpen(false);
      setEditingAccount(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลบัญชีได้";
      setFormServerError(msg);
      notify.error({
        title: "บันทึกข้อมูลไม่สำเร็จ",
        description: msg,
      });
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleConfirmDelete = async (account: UnifiedAccountRow) => {
    try {
      setIsDeleting(true);
      await userService.deleteAccount(account.id, account.accountTable);

      if (account.accountTable === "ADMIN") {
        setAdmins((prev) => prev.filter((a) => a.id !== account.id));
      } else {
        setUsers((prev) => prev.filter((u) => u.id !== account.id));
      }

      setDeletingAccount(null);
      notify.deleted({
        title: "ลบบัญชีผู้ใช้งานเรียบร้อยแล้ว",
        description: `ลบ "${account.fullName}" ออกจากระบบถาวรแล้ว`,
      });
    } catch (err) {
      notify.error({
        title: "ลบบัญชีไม่สำเร็จ",
        description:
          err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการลบบัญชี",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <UsersHeaderBar
        stats={stats}
        isRefreshing={isRefreshing}
        onRefresh={fetchLatestAccounts}
        onOpenResync={() => setResyncModalOpen(true)}
        onOpenCreate={() => {
          setEditingAccount(null);
          setFormServerError("");
          setFormModalOpen(true);
        }}
      />

      <UsersFilterBar
        departments={departments}
        searchQuery={searchQuery}
        selectedDepId={selectedDepId}
        roleTab={roleTab}
        statusFilter={statusFilter}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        onDepChange={(dep) => {
          setSelectedDepId(dep);
          setCurrentPage(1);
        }}
        onRoleTabChange={(tab) => {
          setRoleTab(tab);
          setCurrentPage(1);
        }}
        onStatusFilterChange={(st) => {
          setStatusFilter(st);
          setCurrentPage(1);
        }}
        onResetFilters={() => {
          setSearchQuery("");
          setSelectedDepId("");
          setRoleTab("ALL");
          setStatusFilter("ALL");
          setCurrentPage(1);
        }}
      />

      <UsersTable
        rows={paginatedRows}
        totalFilteredCount={filteredRows.length}
        currentPage={safeCurrentPage}
        pageSize={pageSize}
        currentAdminId={currentAdminId}
        processingId={processingId}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        onToggleStatus={handleToggleStatus}
        onEdit={(item) => {
          setEditingAccount(item);
          setFormServerError("");
          setFormModalOpen(true);
        }}
        onDelete={(item) => setDeletingAccount(item)}
      />

      <UserFormModal
        key={
          editingAccount
            ? `edit-${editingAccount.accountTable}-${editingAccount.id}`
            : `new-account-${formModalOpen}`
        }
        isOpen={formModalOpen}
        editingAccount={editingAccount}
        existingAccounts={unifiedRows}
        departments={departments}
        positions={positions}
        isSubmitting={isSubmittingForm}
        serverError={formServerError}
        onClose={() => {
          setFormModalOpen(false);
          setEditingAccount(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <PersonDbResyncModal
        isOpen={resyncModalOpen}
        sourceTableName="tbl_account"
        targetTitle="บัญชีผู้ใช้งานจาก person_yth_db"
        endpointPath="/users/resync"
        showDefaultPassword={true}
        onClose={() => setResyncModalOpen(false)}
        onSuccess={async (summary) => {
          await fetchLatestAccounts();
          setCurrentPage(1);
          notify.synced({
            title: "Resync บัญชีผู้ใช้งานสำเร็จ",
            description: `เพิ่มใหม่ ${summary.created} บัญชี, อัปเดต ${summary.updated} บัญชี`,
            toastId: "resync-users",
          });
        }}
      />

      <DeleteUserModal
        account={deletingAccount}
        isDeleting={isDeleting}
        onClose={() => setDeletingAccount(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
