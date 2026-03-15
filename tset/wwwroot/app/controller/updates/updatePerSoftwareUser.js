app.controller("UpdatePerSoftwareUserController", function ($scope, $http, $routeParams) {

    const softwareUserId = $routeParams.id;
    const currentUser = context.getCachedData(context.cacheConfig.currentUser);
    const taskStatus = context.getCachedData(context.cacheConfig.taskstatus);
    const lookupuser = helper.createStore({ key: 'id', loadUrl: rootPath + 'api/setup/users' });
    const lookupSoftware = helper.createStore({ key: 'id',loadUrl: rootPath + 'api/software/softwarelist/' + softwareUserId});

    let selectedFile = null;

    (function setTitle() {
        helper.ajax({
            url: rootPath + 'api/software/softwareusername/' + softwareUserId, //$routeParams.id,
            method: 'GET',
            callback: function (resp) {
                companyName = resp[0].customerName;
                helper.setTitle(companyName + " " + "(कार्यहरूको सूची)");
            }
        });
    })();


    $("#list").dxDataGrid({
        dataSource:
            helper.createStore({
                key: 'id',
                loadUrl: rootPath + 'api/updates/updateTasklists/' + $routeParams.id,
                saveUrl: rootPath + 'api/updates/saveUpdateTasklist',
                deleteUrl: rootPath + 'api/updates/deleteUpdateTasklist'
               
            }),
        onContentReady: function (e) {
            const data = e.component.getDataSource().items();
        },

        onToolbarPreparing(e) {
            e.toolbarOptions.items.unshift(
                {
                    location: "after",
                    widget: "dxButton",
                    options: {
                        icon: "plus",
                        onClick: addPopup
                    }
                },
            );
        },
        columns: [
            {
                caption: "SN",
                width: 50,
                cellTemplate: function (container, options) {
                    const grid = $("#list").dxDataGrid("instance");
                    const rowIndex = grid.pageIndex() * grid.pageSize() + options.rowIndex + 1;
                    container.text(rowIndex);
                },
            },
            {
                dataField: "miti", caption: "मिति",
                allowGrouping: true, allowEditing: false,
                width: 100
            },
            {
                dataField: "softwareNameNp", caption: "सफ्टवेयरको नाम",
                allowGrouping: true, allowEditing: false,
                width: 200
            },
            {
                dataField: "task", caption: "कार्यहरू",
                allowGrouping: true, allowEditing: true,
                minWidth: 200, maxWidth: 400,
            },
            {
                dataField: "supportReqBy", caption: "सम्पर्क गर्ने व्यक्ति",
                allowGrouping: true, allowEditing: true,
                width: 130
            },
            {
                dataField: "createdBy", caption: "कार्य गर्ने व्यक्ति",
                allowGrouping: true, allowEditing: false,
                width: 120,
                lookup: { dataSource: lookupuser, valueExpr: "id", displayExpr: "name" },
            },
            {
                dataField: "taskStatus", caption: "स्थिति",
                allowGrouping: true, allowEditing: true,
                width: 90,
                lookup: { dataSource: taskStatus, valueExpr: "id", displayExpr: "status" }
            },
            {
                dataField: "filePath", caption: " ",
                width: 50,
                allowEditing: false,
                cellTemplate: function (container, options) {
                    const filePath = options.data.filePath;
                    if (filePath) {
                        $("<div>")
                            .dxButton({
                                icon: "file",
                                hint: "document",
                                type: "default",
                                stylingMode: "text",
                                onClick: function () {
                                    window.open(filePath, "_blank");
                                }
                            })

                            .appendTo(container);
                    }
                }
            },

            {
                type: "buttons",
                width: 80, 
                buttons: [

                    //{
                    //    hint: "Document",
                    //    icon: "file",
                    //    visible: function (e) {
                    //        return !!e.row.data.filePath;
                    //    },
                    //    onClick: function (e) {
                    //        const fileUrl = e.row.data.filePath;
                    //        if (fileUrl) {
                    //            window.open(fileUrl, "_blank");
                    //        }
                    //    }
                    //},
                    
                    {
                        hint: "Edit",
                        icon: "edit",
                        visible: function (e) {
                            return currentUser.permissionId === 1 || e.row.data.createdBy === currentUser.id;
                        },
                        onClick: function (e) {
                            $("#list").dxDataGrid("instance").editRow(e.row.rowIndex);
                        }
                    },
                    {
                        hint: "Delete",
                        icon: "trash",
                        visible: function (e) {
                            return currentUser.permissionId === 1;
                        },
                        onClick: function (e) {

                            const taskId = e.row.key;
                            if (!taskId) return;

                            helper.confirm(
                                "Are you sure you want to delete this record?",
                                function () {
                                    helper.ajax({
                                        url: rootPath + 'api/updates/deleteUpdateTasklist?id=' + taskId,
                                        method: 'DELETE',
                                        callback: function (resp) {
                                            $("#list").dxDataGrid("instance").refresh();
                                            helper.showMessage("Task deleted successfully");
                                        },
                                        error: function (xhr) {
                                            helper.showErrorMessage("Error deleting task");
                                        }
                                    });
                                },
                            );
                        }
                    }
                ]
            }
        ],
        editing: {
            mode: "popup",
            allowEditing: true,
            allowUpdating: true,
            allowDeleting: true,
            useIcons: true,
            popup: {
                title: "कार्य विधि",
                showTitle: true,
                width: 500,
                height: "auto",
                position: { my: "center", at: "center", of: window },
                onShown: function () {
                    selectedFile = null; 
                },
                onHidden: function () {
                    selectedFile = null; 
                }
            },
            form: {
                colCount: 1,
                items: [
                    { dataField: "miti", label: { text: "मिति" } },
                    { dataField: "supportReqBy", label: { text: "सम्पर्क गर्ने व्यक्ति" } },
                    {
                        dataField: "taskStatus", label: { text: "स्थिति" },
                        editorType: "dxSelectBox",
                        editorOptions: {
                            dataSource: taskStatus,
                            valueExpr: "id",
                            displayExpr: "status", placeholder: "स्थिति छान्नुहोस्"
                        },
                        validationRules: [{ type: "required", message: "स्थिति छान्नुहोस्" }]
                    },
                    {
                        dataField: "task", label: { text: "कार्यहरू" }, editorType: "dxTextArea",
                        editorOptions: { minHeight: 100, maxHeight: 250, autoResizeEnabled: true }
                    },
                    {
                        dataField: "file",
                        label: { text: "Upload Document" },
                        editorType: "dxFileUploader",
                        editorOptions: {
                            name: "file",
                            multiple: false,
                            accept: ".png,.jpg,.jpeg,.pdf",
                            uploadMode: "useButton",
                            showFileList: true,
                            onValueChanged: function (e) {
                                if (e.value && e.value.length > 0) {
                                    const file = e.value[0];
                                    const allowedExtensions = [".png", ".jpg", ".jpeg", ".pdf"];
                                    const fileName = file.name.toLowerCase();
                                    const isValid = allowedExtensions.some(ext => fileName.endsWith(ext));

                                    if (!isValid) {
                                        helper.showErrorMessage("Only PNG, JPG, JPEG, or PDF files are allowed.");
                                        e.component.reset();
                                        selectedFile = null;
                                    } else {
                                        selectedFile = file;
                                        const form = e.component.option("form");
                                        if (form) {
                                            let formData = form.option("formData");
                                            formData.file = file.name; 
                                            form.option("formData", formData);
                                        }
                                    }
                                } else {
                                    selectedFile = null;
                                }
                            },
                            selectButtonText: "Choose File",
                            labelText: ""
                        }
                    }
                ]
            }
        },

        //onRowUpdating: function (e) {
        //    e.cancel = true;


        //    const fullData = { ...e.oldData, ...e.newData };

        //    const formData = new FormData();
        //    for (let key in fullData) {
        //        if (fullData.hasOwnProperty(key)) {
        //            formData.append(key, fullData[key]);
        //        } else {
        //            formData.append("file", null);
        //        }
        //    }
        //    if (selectedFile instanceof File) {
        //        formData.append("file", selectedFile);
        //    }
        //    console.log("Selected file:", selectedFile);
        //till ajax }
        onSaving: function (e) {
            if (e.changes.length === 0 && selectedFile) {
                e.changes.push({
                    type: "update",
                    key: e.component.option("editing").editRowKey,
                    data: {}
                });
            }

            if (e.changes.length > 0) {
                e.cancel = true;
                const change = e.changes[0];
                const grid = e.component;

                const rowData = grid.getDataSource().items().find(x => x.id === change.key);
                const fullData = { ...rowData, ...change.data };

                const formData = new FormData();
                for (let key in fullData) {
                    if (key !== "file") {
                        formData.append(key, fullData[key] ?? "");
                    }
                }
                if (selectedFile instanceof File) {
                    formData.append("file", selectedFile);
                }

                helper.ajax({
                    url: rootPath + 'api/updates/saveUpdateTasklist',
                    method: 'POST',
                    data: formData,
                    callback: function (resp) {
                        helper.showMessage("Saved successfully");
                        $("#list").dxDataGrid("instance").refresh();
                        e.component.cancelEditData();
                    },
                    error: function (xhr) {
                        helper.showErrorMessage("Error saving data");
                        selectedFile = null;
                    }
                });
            }
        },


        headerFilter: { visible: true },
        filterRow: { visible: true },
        searchPanel: { visible: true },
        groupPanel: { visible: true },
        allowColumnReordering: true,
        allowColumnResizing: true,
        wordWrapEnabled: true,
        columnAutoWidth: false,
        showBorders: true
    });

    function addPopup() {
        const formInstance = $("#addForm").dxForm("instance");
        if (formInstance) {
            formInstance.option("formData", {});
        }

        $("#addPopup").dxPopup("instance").show();

        setTimeout(() => {
            const todayNepali = NepaliFunctions.ConvertDateFormat(NepaliFunctions.GetCurrentBsDate(), "YYYY-MM-DD");
            $(".miti").val(todayNepali).trigger("changeDate");

            if (formInstance) {
                let formData = formInstance.option("formData") || {};
                formData.miti = todayNepali;
                formInstance.option("formData", formData);
            }
        }, 50);
    }

    $("#addPopup").dxPopup({
        width: 500,
        height: "auto",
        visible: false,
        title: "नयाँ अद्यावधिक थप्नुहोस्",
        dragEnabled: true,
        closeOnOutsideClick: false,
        showCloseButton: true,
        contentTemplate: function (contentElement) {
            contentElement.append($("<div id='addForm'>"));
            var formItems = [
                {
                    dataField: "miti", label: { text: "मिति" },
                    template: function (data, itemElement) {
                        const input = $("<input type='text' class='miti form-control'>")
                            .attr("autocomplete", "off")
                            .appendTo(itemElement);

                        input.npdatepicker().on("changeDate", function () {
                            const value = $(this).val();
                            let formInstance = $("#addForm").dxForm("instance");
                            let formData = formInstance.option("formData");
                            formData.miti = value;
                            formInstance.option("formData", formData);
                        });
                    },
                    validationRules: [{ type: "required", message: "मिति थप्नुहोस" }]
                },
                {
                    dataField: "softwareId",
                    label: { text: "सफ्टवेयर" },
                    editorType: "dxSelectBox",
                    editorOptions: {
                        dataSource: lookupSoftware,
                        valueExpr: "id",
                        displayExpr: "softwareNameNp",
                        placeholder: "सफ्टवेयर छान्नुहोस्"
                    },
                    validationRules: [{ type: "required", message: "Software छान्नुहोस्" }]
                },
                {
                    dataField: "supportReqBy", label: { text: "सम्पर्क गर्ने व्यक्ति" },
                    editorOptions: { placeholder: "सम्पर्क गर्ने व्यक्तिको नाम " },
                    validationRules: [{ type: "required", message: "सम्पर्क गर्ने व्यक्ति" }]
                },
                {
                    dataField: "taskStatus",
                    label: { text: "स्थिति" },
                    editorType: "dxSelectBox",
                    editorOptions: {
                        dataSource: taskStatus,
                        valueExpr: "id",
                        displayExpr: "status", placeholder: "स्थिति छान्नुहोस्",
                        value: 1 
                    },
                    validationRules: [{ type: "required", message: "स्थिति छान्नुहोस्" }]
                },
                {
                    dataField: "task",
                    label: { text: "कार्य (अद्यावधिक)" },
                    editorType: "dxTextArea",
                    editorOptions: {
                        height: 100,
                        maxLength: 500,
                    },
                    validationRules: [{ type: "required", message: "अद्यावधिकहरू थप्नुहोस" }],
                    colSpan: 2
                },
                {
                    dataField: "file",
                    label: { text: "अपलोड" },
                    editorType: "dxFileUploader",
                    editorOptions: {
                        name: "file", 
                        multiple: false,
                        accept: ".png,.jpg,.jpeg,.pdf",
                        // uploadMode: "useForm",
                        uploadMode: "useButton",

                 
                        //onValueChanged: function (e) {
                        //    const uploader = e.component;
                        //    if (!e.value || e.value.length === 0) {
                        //    }
                        //},

                        onValueChanged: function (e) {
                            if (e.value && e.value.length > 0) {
                                const file = e.value[0];
                                const allowedExtensions = [".png", ".jpg", ".jpeg", ".pdf"];
                                const fileName = file.name.toLowerCase();
                                const isValid = allowedExtensions.some(ext => fileName.endsWith(ext));

                                if (!isValid) {
                                    helper.showErrorMessage("Only PNG, JPG, JPEG, or PDF files are allowed.", "error", 3000);
                                    e.component.reset(); 
                                }
                            }
                        },
                        onFilesUploaded: function (e) {
                        },
                        onUploadError: function (e) {
                            helper.showMessage("Error uploading file");
                        },
                        selectButtonText: "Choose File",
                        labelText: ""
                    },
                   
                    //validationRules: [{ type: "required", message: "फाइल अपलोड गर्नुहोस्" }],
                    colSpan: 2
                },
                {
                    itemType: "button",
                    buttonOptions: {
                        text: "Save",
                        type: "success",
                        onClick: function () {

                            const form = $("#addForm").dxForm("instance");
                            const result = form.validate();

                            if (!result.isValid) return;

                            const data = form.option("formData");
                            const formData = new FormData();
                            
                            Object.entries(data).forEach(([key, value]) => {
                                if (key !== "file") {
                                    formData.append(key, value);
                                }
                            });

                            formData.append("softwareUserId", softwareUserId);

                            const uploader = form.getEditor("file");
                            const files = uploader.option("value");

                            if (files?.length) {
                                formData.append("file", files[0]);
                            }

                            helper.ajax({
                                url: rootPath + 'api/updates/saveUpdateTasklist',
                                method: 'POST',
                                data: formData,
                                callback: function (resp) {
                                    helper.showMessage("Saved successfully");
                                    $("#addPopup").dxPopup("instance").hide();
                                    $("#list").dxDataGrid("instance").refresh();
                                },
                                error: function (xhr) {
                                    helper.showMessage("Error saving data");
                                }
                            });
                        }
                    }
                }
            ]

            $("#addForm").dxForm({
                formData: {},
                colCount: 1,
                items: formItems
            });
        },

    });

});
