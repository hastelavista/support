
app.controller("softwareUserDetailsController", function ($scope, $routeParams, $http) {

    const softwareUserId = $routeParams.id; 
    var companyName;
    const currentUser = context.getCachedData(context.cacheConfig.currentUser);
    const lookupuser = helper.createStore({ key: 'id', loadUrl: rootPath + 'api/setup/users' });


    var softwareList = [];
    helper.ajax({
        url: rootPath + 'api/software/softwarelist/' + softwareUserId,
        method: 'GET',
        callback: function (resp) {
            softwareList = resp;
        }
    });

    helper.ajax({
        url: rootPath + 'api/software/softwareusername/' + $routeParams.id,
        method: 'GET',
        callback: function (resp) {
            companyName = resp[0].customerName;
            displayCompanyName(companyName);
        }
    });

    function displayCompanyName(name) {
        helper.setTitle(companyName);
    }
     
    $("#list").dxDataGrid({
        dataSource: 
            helper.createStore({
            key: 'id',
            loadUrl: rootPath + 'api/software/softwareuserdetaillists/' + $routeParams.id,
            saveUrl: rootPath + 'api/software/savesoftwareuserdetaillists',
            deleteUrl: rootPath + 'api/software/deletesoftwareuserdetaillists'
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
                dataField: "miti", caption: "मिति", allowGrouping: true, allowEditing: false,
                width: 120
            },
            {
                dataField: "softwareNameNp", caption: "सफ्टवेयरको नाम", allowGrouping: true, allowEditing: false,
                width: 200
            },
            {
                dataField: "remarks", caption: "टिप्पणीहरू", allowGrouping: true, allowEditing: true,
                minWidth: 200, maxWidth: 400,
            },
            {
                dataField: "supportReqBy", caption: "सम्पर्क गर्ने व्यक्ति", allowGrouping: true, allowEditing: true,
                width: 150
            },
            { dataField: "createdBy", caption: "कार्य गर्ने व्यक्ति", allowGrouping: true, allowEditing: false ,
                width: 120,
                lookup: {
                    dataSource: lookupuser,
                    valueExpr: "id",
                    displayExpr: "name"
                },
          
            },
            {
                type: "buttons",
                width: 100,
                //buttons: currentUser && currentUser.permissionId === 1
                //    ? ["edit", "delete"]
                //    : ["edit"], 
                buttons: [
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
                            $("#list").dxDataGrid("instance").deleteRow(e.row.rowIndex);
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
            },
            form: {
                colCount: 1,
                items: [
                    { dataField: "miti", label: { text: "मिति" } },
                    { dataField: "supportReqBy", label: { text: "सम्पर्क गर्ने व्यक्ति" } },
                    {
                        dataField: "remarks", label: { text: "टिप्पणी" }, editorType: "dxTextArea",
                        editorOptions: {
                            minHeight: 100,
                            maxHeight: 250,
                            autoResizeEnabled: true
                        }
                    }
                ]
            }
        },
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

        setTimeout(()=> {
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
        title: "नयाँ टिप्पणी थप्नुहोस्",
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
                        dataSource: softwareList,
                        valueExpr: "id",
                        displayExpr: "softwareNameNp",
                        placeholder: "सफ्टवेयर छान्नुहोस्"
                    },
                    validationRules: [{ type: "required", message: "Software छान्नुहोस्" }]
                },
                {
                    dataField: "supportReqBy", label: { text: "सम्पर्क गर्ने व्यक्ति" },
                    validationRules: [{ type: "required", message: "सम्पर्क गर्ने व्यक्ति" }]
                }
            ];
            if (currentUser && currentUser.permissionId === 1) {
                formItems.push({
                    dataField: "isTransaction",
                    label: { text: "लेनदेन को विषय ?" },
                    editorType: "dxCheckBox",
                    editorOptions: {
                        text: "Yes"
                    }
                });
            }
            formItems = formItems.concat([
                {
                    dataField: "remarks",
                    label: { text: "टिप्पणीहरू" },
                    editorType: "dxTextArea",
                    editorOptions: {
                        height: 100,
                        maxLength: 500,
                    },
                    validationRules: [{ type: "required", message: "टिप्पणीहरू थप्नुहोस" }],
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
                            const data = form.option("formData");

                            if (!result.isValid) {
                                return;
                            }

                            data.softwareUserId = softwareUserId;

                            helper.ajax({
                                url: rootPath + 'api/software/savesoftwareuserdetaillists',
                                method: 'POST',
                                data: data,
                                callback: function (resp) {
                                    helper.showMessage("Saved successfully");
                                    $("#addPopup").dxPopup("instance").hide();
                                    $("#list").dxDataGrid("instance").refresh();
                                }
                            });
                        }
                    }
                }
            ]);

            $("#addForm").dxForm({
                formData: {},
                colCount: 1,
                items: formItems
            });
        },
     
    });
});