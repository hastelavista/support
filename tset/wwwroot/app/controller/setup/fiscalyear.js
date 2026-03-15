app.controller("fiscalYearController", function ($scope) {
    helper.setTitle('आर्थिक वर्ष');

    $("#list").dxDataGrid({
        dataSource: helper.createStore({
            key: "id",
            loadUrl: rootPath + 'api/setup/fiscalyears',
            saveUrl: rootPath + 'api/setup/savefiscalyear',
            deleteUrl: rootPath + 'api/setup/deletefiscalyear'
        }),
        editing: {
            mode: "popup",
            allowUpdating: true,
            allowAdding: true,
            allowDeleting: true,
            popup: {
                title: "आर्थिक वर्ष",
                showTitle: true,
            },
            form: {
                items: [
                    { dataField: "name" },
                    { dataField: "alias" },
                    { dataField: "startMiti" },
                    { dataField: "endMiti" },
                    { dataField: "isActive" }
                ]
            }
        },
        paging: {
            pageSize: 10
        },
        pager: {
            showPageSizeSelector: true,
            allowedPageSizes: [10, 25, 50, 100]
        },
        remoteOperations: true,
        onEditorPreparing: onEditorPreparing,
        onRowValidating: function (e) {
            //if (!e.newData.startMiti || !e.newData.startMiti) {
            //    e.errorText = 'कृपया मिति राख्नुहोला';
            //    e.isValid = false
            //}
        },
        searchPanel: {
            visible: true,
            highlightCaseSensitive: true
        },
        allowColumnReordering: true,
        rowAlternationEnabled: true,
        showBorders: true,
        showRowLines: true,
        columns: [
            {
                dataField: "name",
                caption: "आर्थिक वर्ष",
                validationRules: [{ type: "required", message: 'कृपया आर्थिक वर्ष राख्नुहोला' }]
            },
            {
                dataField: "alias",
                caption: "उपनाम"
            },
            {
                dataField: "startMiti",
                caption: "मिति देखि",
                editCellTemplate: mitiCellTemplate,
            },
            {
                dataField: "endMiti",
                caption: "मिति सम्म",
                editCellTemplate: mitiCellTemplate,
            },
            {
                dataField: "isActive",
                cellTemplate: stateCellTemplate
            }
        ]
    });

    function onEditorPreparing(e) {
        if (e.parentType === "dataRow" && e.dataField == "isActive") {
            if (e.row.data.id > 0) {
                e.editorOptions.disabled = true;
            }
        }
    }

    function mitiCellTemplate(cellElement, cellInfo) {
        var html = `<div class="dx-field-item-content dx-field-item-content-location-right">
                        <div class="dx-show-invalid-badge dx-textbox dx-texteditor dx-editor-outlined dx-texteditor-empty dx-widget">
                            <div class="dx-texteditor-container">
                                <div class="dx-texteditor-input-container">
                                    <input autocomplete="off" class="dx-texteditor-input miti" type="text" spellcheck="false" tabindex="0" role="textbox" value="${(cellInfo.value ? cellInfo.value : '')}">
                                    <div class="dx-placeholder"></div>
                                </div>
                                <div class="dx-texteditor-buttons-container"><div>
                            </div>
                        </div>
                    </div>`;

        $(html).appendTo(cellElement);
        $(".miti").npdatepicker().on("changeDate", function () {
            cellInfo.setValue($(this).val());
        });
    }

    function stateCellTemplate(container, options) {
        return $("<div>")
            .append(`<a href='#' class="toggle-active-year" 
                style="color:${options.data.isActive === true ? '#34A853' : '#EA4335'}; cursor: pointer; text-decoration: underline;">
                ${options.data.isActive === true ? "Active" : "Inactive"}</a>`)
            .on('click', function (e) {
                e.preventDefault();
                helper.ajax({
                    url: rootPath + 'api/setup/fystatuschanged/' + options.data.id,
                    method: 'GET',
                    callback: function () {
                        window.location.reload();
                    }
                });
            }).appendTo(container);
    }


});