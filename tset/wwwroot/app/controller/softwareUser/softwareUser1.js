app.controller("softwareUser1Controller", function ($scope, $http, $routeParams) {
    helper.setTitle("सफ्टवेयर प्रयोगकर्ताहरूको सूची");


    const currentUser = context.getCachedData(context.cacheConfig.currentUser);
    const allowEdit = currentUser && currentUser.permissionId === 1;
    const lookuplocalbody = helper.createStore({ key: 'id', loadUrl: rootPath + 'api/common/localbodies' });
    const lookupsoftware = helper.createStore({ key: 'id', loadUrl: rootPath + 'api/setup/softwarelist' });
   
    let _editRowData = null;




    //function getFilteredDistrict(options) {
    //    return {
    //        store: context.getCachedData(context.cacheConfig.district),
    //        filter: options.data ? ['provinceId', '=', options.data.provinceId] : null
    //    };
    //}

    //function getFilteredLocalBody(options) {
    //    return {
    //        store: context.getCachedData(context.cacheConfig.localBody),
    //        filter: options.data ? ['districtId', '=', options.data.districtId] : null
    //    };
    //}
    function setDistrictValue(rowData, value) {
        rowData.districtId = null;
        this.defaultSetCellValue(rowData, value);
    }
    function setLocalBodyValue(rowData, value) {
        rowData.localBodyId = null;
        this.defaultSetCellValue(rowData, value);
    }

    const nonEmptySoftwareFilter = [
        ["!", ["softwareId", "=", null]],
        "and",
        ["!", ["softwareId", "=", ""]],
        "and",
        ["!", ["softwareId", "=", "[]"]]
    ];

    function clearPopupForm() {
        const form = $("#addForm").dxForm("instance");
        if (form) {
            form.option("formData", {});
            form.resetValues();

            //const validator = form._getValidator();
            //if (validator) {
            //    validator.reset();
            //}

            const tagBoxContainer = $("#addForm").find(".dx-tagbox");
            if (tagBoxContainer.length > 0) {
                const tagBox = tagBoxContainer.dxTagBox("instance");
                if (tagBox) {
                    tagBox.option("value", []);
                }
            }

            form.itemOption("provinceId", "editorOptions", { disabled: false });
            form.itemOption("districtId", "editorOptions", { disabled: false });

            const districtEditor = form.getEditor("districtId");
            if (districtEditor) {
                districtEditor.option("dataSource", context.getCachedData(context.cacheConfig.district));
            }
        }
    }
    function prefillPopupForm(rowData) {
        const form = $("#addForm").dxForm("instance");
        if (!form || !rowData) return;

        let softwareIds = [];
        if (rowData.softwareId) {
            if (Array.isArray(rowData.softwareId)) {
                softwareIds = rowData.softwareId;
            } else {
                try {
                    softwareIds = JSON.parse(rowData.softwareId);
                } catch (e) {
                    softwareIds = [];
                }
            }
        }

        const formData = {
            id: rowData.id,
            provinceId: rowData.provinceId,
            districtId: rowData.districtId,
            softwareUserName: rowData.softwareUserNameEng || "",
            softwareUserNameNp: rowData.softwareUserName || "",
            softwareId: softwareIds
        };

        form.option("formData", formData);

        if (rowData.provinceId) {
            const districtEditor = form.getEditor("districtId");
            if (districtEditor) {
                districtEditor.option("dataSource", {
                    store: context.getCachedData(context.cacheConfig.district),
                    filter: ["provinceId", "=", rowData.provinceId]
                });
                setTimeout(() => {
                    districtEditor.option("value", rowData.districtId);
                }, 100);
            }
        }

        setTimeout(() => {
            const tagBoxContainer = $("#addForm").find(".dx-tagbox");
            if (tagBoxContainer.length > 0) {
                const tagBox = tagBoxContainer.dxTagBox("instance");
                if (tagBox) {
                    tagBox.option("value", softwareIds);
                }
            }
        }, 150);

        setTimeout(() => {
            const validationGroup = form.option("validationGroup") || form;
            if (validationGroup && validationGroup.reset) {
                validationGroup.reset();
            }
            //form.getItemNames().forEach(itemName => {
            //    const editor = form.getEditor(itemName);
            //    if (editor && editor.reset) {
            //        editor.reset();
            //    }
            //});
        }, 200);

        form.itemOption("provinceId", "editorOptions", { disabled: true });
        form.itemOption("districtId", "editorOptions", { disabled: true });
    }


    $("#list").dxDataGrid({
        dataSource: helper.createStore({
            key: 'id',
            loadUrl: rootPath + 'api/software/softwareuserlists',
            saveUrl: rootPath + 'api/software/savesoftwareuserlists',
            deleteUrl: rootPath + 'api/software/deletesoftwareuserlists'
        }),

        onInitialized: function (e) {
            e.component.filter(nonEmptySoftwareFilter);
        },

        onToolbarPreparing(e) {
            e.toolbarOptions.items.unshift(

                {
                    location: "before",
                    widget: "dxCheckBox",
                    options: {
                        value: false,
                        text: "सबै प्रयोगकर्ताको सूची",
                        onValueChanged: function (args) {
                            const grid = $("#list").dxDataGrid("instance");

                            if (args.value) {
                                grid.clearFilter();
                            } else {
                                grid.filter(nonEmptySoftwareFilter);
                            }
                        }
                    }
                },
                {
                    location: "after",
                    widget: "dxButton",
                    options: {
                        icon: "refresh",
                        hint: "Refresh",
                        onClick: function () {
                            const grid = $("#list").dxDataGrid("instance");

                            grid.clearFilter();
                            grid.searchByText("");
                            grid.state(null);
                            grid.filter(nonEmptySoftwareFilter);
                            grid.refresh();

                            const toolbar = grid.element().find('.dx-toolbar');
                            const checkbox = toolbar.find('.dx-checkbox').dxCheckBox('instance');
                            if (checkbox) {
                                checkbox.option('value', false);
                            }
                        }
                    }
                }
            );
            
            if (allowEdit) {

                const refreshIndex = e.toolbarOptions.items.findIndex(item =>
                    item.widget === "dxButton" &&
                    item.options &&
                    item.options.icon === "refresh"
                );

                if (refreshIndex !== -1) {
                    e.toolbarOptions.items.splice(refreshIndex + 1, 0, {
                        location: "after",
                        widget: "dxButton",
                        options: {
                            icon: "plus",
                            hint: "Add New",
                            //onClick: addPopup
                            onClick: function () {
                                _editRowData = null;
                                openAddPopup(null);
                            }
                        }
                    });
                }
            }
        },
        onEditingStart: function (e) {
            if (e.data.isNotLocalBody) {
                e.cancel = true;
                _editRowData = e.data;
                openAddPopup(_editRowData); 
            }
        },

            editing: {
                mode: "popup",
                allowAdding: false,
                allowEditing: allowEdit,
                allowUpdating: allowEdit,
                allowDeleting: false,
                useIcons: true,
                popup: {
                    title: "सफ्टवेयर सम्पादन",
                    showTitle: true,
                    width: 400,
                    height: "auto",
                    position: { my: "center", at: "center", of: window },
                },
                form: {
                    colCount: 1,
                    items: [
                        {
                            dataField: "provinceId", label: { text: "प्रदेश" },
                            editorOptions: { disabled: false }
                        },
                        {
                            dataField: "districtId", label: { text: "जिल्ला" },
                            editorOptions: { disabled: false }
                        },
                        {
                            dataField: "localBodyId", label: { text: "उपयोगकर्ता" },
                            editorOptions: { disabled: false }
                        },
                        { dataField: "softwareId", label: { text: "सफ्टवेयरको नाम" } }
                    ]
                }
            },

            headerFilter: { visible: true },
            height: "auto",
            scrolling: {
                mode: "standard",
                useNative: true,
                showScrollbar: "always"
            },
            paging: {
                enabled: true, mpageSize: 25
            },
            pager: {
                visible: true,
                showPageSizeSelector: true,
                allowedPageSizes: [25, 50, 75, 100],
            },
            filterRow: { visible: true },
            searchPanel: { visible: true },
            groupPanel: { visible: true },
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            showBorders: true,

            columns: [
                {
                    caption: "SN", width: 50,
                    cellTemplate: function (container, options) {
                        const grid = $("#list").dxDataGrid("instance");
                        const rowIndex = grid.pageIndex() * grid.pageSize() + options.rowIndex + 1;
                        container.text(rowIndex);
                    },
                },

                {
                    dataField: "provinceId", caption: "प्रदेश", allowGrouping: true, allowEditing: false,
                    setCellValue: setDistrictValue,
                    lookup: { dataSource: context.getCachedData(context.cacheConfig.province), valueExpr: "id", displayExpr: "nameNp" },
                    validationRules: [{ type: "required", message: 'कृपया प्रदेश छान्नुहोस्' }]
                },


                {
                    dataField: "districtId", caption: "जिल्ला", allowGrouping: true, allowEditing: false,
                    setCellValue: setLocalBodyValue,
                    headerFilter: {
                        allowSearch: true,
                        searchExpr: ['provinceId', 'districtId'],
                    },
                    lookup: {
                        dataSource: context.getCachedData(context.cacheConfig.district),
                        valueExpr: "id", displayExpr: "nameNp"
                    },
                    validationRules: [{ type: "required", message: 'कृपया जिल्ला छान्नुहोस्' }]

                },

                {
                    dataField: "localBodyId", caption: "उपयोगकर्ता", allowGrouping: true, allowEditing: false,
                    lookup: {
                        dataSource: lookuplocalbody,
                        valueExpr: "id", displayExpr: "nameNp"
                    },
                    cellTemplate: function (container, options) {
                        const displayText = options.text || "-";
                        const softwareUserId = options.data.id;
                        const id = softwareUserId;
                        $("<a>")
                            .attr("href", "#!/softwareUser/softwareUserDetails/" + id)
                            .text(displayText)
                            .appendTo(container);
                    },
                    validationRules: [{ type: "required", message: 'कृपया स्थानीय तह छान्नुहोस्' }]
                },

                {
                    dataField: "softwareId", caption: "सफ्टवेयरको नाम", allowEditing: true,
                    editCellTemplate: function (cellElement, cellInfo) {
                        $("<div>").dxTagBox({
                            items: context.getCachedData(context.cacheConfig.softwareList),
                            displayExpr: "softwareNameNp",
                            valueExpr: "id",
                            value: cellInfo.value ? (Array.isArray(cellInfo.value) ? cellInfo.value : JSON.parse(cellInfo.value)) : [],
                            onValueChanged: function (e) {
                                cellInfo.setValue(e.value);
                            }
                        }).appendTo(cellElement);
                    },
                    calculateDisplayValue: function (e) {
                        var softwareIds = [];
                        if (e.softwareId && !Array.isArray(e.softwareId)) {
                            try {
                                softwareIds = JSON.parse(e.softwareId);
                            } catch (err) {
                                softwareIds = [];
                            }
                        } else {
                            softwareIds = e.softwareId || [];
                        }

                        var softwareData = context.getCachedData(context.cacheConfig.softwareList);
                        var softwareNames = softwareIds.map(id => {
                            const item = softwareData.find(x => x.id == id);
                            return item?.softwareNameNp || "";
                        });

                        return softwareNames.join(', ');
                    }
                },

                ...(allowEdit ? [{
                    type: "buttons",
                    buttons: ["edit"]
                }] : [])
            ],
    });
    

    //function addPopup() {
    //    const formInstance = $("#addForm").dxForm("instance");
    //    if (formInstance) {
    //        formInstance.option("formData", {});
    //    }
    //    $("#addPopup").dxPopup("instance").show();
    //}
    function openAddPopup(rowData) {
        _editRowData = rowData || null;
        const popup = $("#addPopup").dxPopup("instance");

        if (_editRowData && _editRowData.id) {
            popup.option("title", "प्रयोगकर्ता सम्पादन");
        } else {
            popup.option("title", "नयाँ प्रयोगकर्ता थप्नुहोस्");
        }

        if (_editRowData && _editRowData.id) {
            prefillPopupForm(_editRowData);
        } else {
            clearPopupForm();
        }

        popup.show();
    }

    $("#addPopup").dxPopup({
        width: 500,
        height: "auto",
        visible: false,
        //title: "नयाँ प्रयोगकर्ता थप्नुहोस्",
        dragEnabled: true,
        closeOnOutsideClick: true,
        showCloseButton: true,
        onShown: function () {
            if (_editRowData && _editRowData.id) {
                prefillPopupForm(_editRowData);
            } else {
                clearPopupForm();
            }
        },
        contentTemplate: function (contentElement) {
            contentElement.append($("<div id='addForm'>"));

            const form = $("#addForm").dxForm({
                formData: {},
                colCount: 1,
                items: [
                    {
                        dataField: "provinceId",
                        label: { text: "प्रदेश" },
                        editorType: "dxSelectBox",
                        editorOptions: {
                            dataSource: context.getCachedData(context.cacheConfig.province),
                            valueExpr: "id", displayExpr: "nameNp", placeholder: "प्रदेश छान्नुहोस्",
                            onValueChanged: function (e) {
                                const form = $("#addForm").dxForm("instance");
                                const formData = form.option("formData");
                                const provinceId = e.value;

                                formData.districtId = null;
                                form.option("formData", formData);

                                const districtEditor = form.getEditor("districtId");
                                districtEditor.option("dataSource", {
                                    store: context.getCachedData(context.cacheConfig.district),
                                    filter: ["provinceId", "=", provinceId]
                                });
                            }
                        },
                        validationRules: [{ type: "required", message: "प्रदेश थप्नुहोस" }]
                    },
                    {
                        dataField: "districtId",
                        label: { text: "जिल्ला" },
                        editorType: "dxSelectBox",
                        editorOptions: {
                            dataSource: context.getCachedData(context.cacheConfig.district),
                             valueExpr: "id", displayExpr: "nameNp", placeholder: "जिल्ला छान्नुहोस्"
                        },
                        validationRules: [{ type: "required", message: "जिल्ला थप्नुहोस" }]
                    },
                    {
                        dataField: "softwareUserName",
                        label: { text: "उपयोगकर्ता" },
                        editorType: "dxTextBox",
                        editorOptions: { placeholder: "अंग्रेजीमा नाम लेख्नुहोस्" },
                        validationRules: [{ type: "required", message: "उपयोगकर्ता थप्नुहोस" }]
                    },
                    {
                        dataField: "softwareUserNameNp",
                        label: { text: "उपयोगकर्ता" },
                        editorType: "dxTextBox",
                        editorOptions: { placeholder: "नेपालीमा नाम लेख्नुहोस्" },
                        validationRules: [{ type: "required", message: "उपयोगकर्ता थप्नुहोस" }]
                    },
                    {
                        dataField: "softwareId",
                        label: { text: "सफ्टवेयरको नाम" },
                        template: function (data, itemElement) {
                            const form = $("#addForm").dxForm("instance");
                            const selectedValue = form.option("formData")?.softwareId || [];

                            $("<div>").dxTagBox({
                                dataSource: lookupsoftware,
                                displayExpr: "softwareNameNp",
                                valueExpr: "id",
                                value: selectedValue,
                                height: 80,
                                showSelectionControls: true,
                                multiline: true,
                                placeholder: "सफ्टवेयर छान्नुहोस्",
                                onValueChanged: function (e) {
                                    form.updateData("softwareId", e.value); 
                                }
                            }).appendTo(itemElement);
                        },
                        validationRules: [{
                            type: "required", message: "सफ्टवेयरको नाम थप्नुहोस"
                        }]
                    },

                    {
                        itemType: "button",
                        buttonOptions: {
                            text: "Save",
                            type: "success",
                            onClick: function () {
                                const form = $("#addForm").dxForm("instance");
                                if (!form.validate().isValid) {
                                    return;
                                }
                                const data = form.option("formData");

                                helper.ajax({
                                    url: rootPath + 'api/software/addsoftwareuserlists',
                                    method: 'POST',
                                    data: data,
                                    callback: function (resp) {
                                        alertify.success("Saved");

                                        $("#addPopup").dxPopup("instance").hide();
                                        const grid = $("#list").dxDataGrid("instance");
                                        grid.refresh();
                                     
                                    }
                                });
                            }
                        }
                    }
                ]
            }).dxForm("instance");
        }
    });

});
