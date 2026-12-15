import {describe, expect, it, vi} from "vitest";
import {Dialog, __setOpenMobileSheetDialog} from "../support/siyuan";
import {openDialog} from "../../src/core/host-dialog";

describe("openDialog", () => {
    it("启用抽屉且宿主支持时把选项交给 openMobileSheetDialog", () => {
        const factory = vi.fn((options: any) => new Dialog(options));
        __setOpenMobileSheetDialog(factory);
        const dialog = openDialog({content: "x", title: "t"}, {initiallyExpanded: true});
        expect(factory).toHaveBeenCalledWith({content: "x", title: "t", mobileSheet: {initiallyExpanded: true}});
        expect(dialog).toBe(Dialog.instances[0]);
    });

    it("未启用抽屉时保持普通 Dialog", () => {
        const factory = vi.fn((options: any) => new Dialog(options));
        __setOpenMobileSheetDialog(factory);
        const dialog = openDialog({content: "x"});
        expect(factory).not.toHaveBeenCalled();
        expect(dialog).toBe(Dialog.instances[0]);
    });

    it("旧宿主未导出 openMobileSheetDialog 时回退普通 Dialog", () => {
        __setOpenMobileSheetDialog(undefined);
        expect(() => openDialog({content: "x"}, true)).not.toThrow();
        expect(Dialog.instances).toHaveLength(1);
    });
});
