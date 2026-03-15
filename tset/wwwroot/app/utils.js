const utils = {
    mitiFormTemplate: function (data, itemElement) {
        const currentMiti = context.getCachedData(context.cacheConfig.fiscalyear)?.currentMiti;

        let rawDateValue = data.editorOptions.value ? data.editorOptions.value : currentMiti;
        let formattedDateValue = rawDateValue?.replaceAll('/', '-');
        data.component.updateData(data.dataField, formattedDateValue);

        var html = `<div class="dx-field-item-content dx-field-item-content-location-right">
                        <div class="dx-show-invalid-badge dx-textbox dx-texteditor dx-editor-outlined dx-texteditor-empty dx-widget">
                            <div class="dx-texteditor-container">
                                <div class="dx-texteditor-input-container">
                                     <!-- <input autocomplete="off" class="dx-texteditor-input miti" type="text" spellcheck="false" tabindex="0" role="textbox" value="${(data.editorOptions.value ? data.editorOptions.value : currentMiti)}" data-field="${data.dataField}"> -->
                                     <input autocomplete="off" class="dx-texteditor-input miti" type="text" spellcheck="false" tabindex="0" role="textbox" value="${formattedDateValue}" data-field="${data.dataField}"> 
                                    <div class="dx-placeholder"></div>
                                </div>
                                <div class="dx-texteditor-buttons-container"><div>
                            </div>
                        </div>
                    </div>`
        ;

        itemElement.append(html);
        $(itemElement).find(".miti").npdatepicker().on("changeDate", function () {
            data.component.updateData(data.dataField, $(this).val());
        });
    },
    mitiCellTemplate: function (cellElement, cellInfo) {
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
    },
    timeFormTemplate: function (data, itemElement) {
        var html = `<div class="dx-field-item-content dx-field-item-content-location-right">
                        <div class="dx-show-invalid-badge dx-textbox dx-texteditor dx-editor-outlined dx-texteditor-empty dx-widget">
                            <div class="dx-texteditor-container">
                                <div class="dx-texteditor-input-container">
                                    <input value="${(data.editorOptions.value ? data.editorOptions.value : '')}" data-field="${data.dataField}" class="form-control time" id="time" type="time" step="1"> 
                                    <div class="dx-placeholder"></div>
                                </div>
                                <div class="dx-texteditor-buttons-container"><div>
                            </div>
                        </div>
                    </div>`;

        itemElement.append(html);
        $(`input[type="time"][data-field="${data.dataField}"]`).on("blur", function () {
            data.component.updateData(data.dataField, $(this).val());
        })
    },
    timeCellTemplate: function (cellElement, cellInfo) {
        var html = `<div class="dx-field-item-content dx-field-item-content-location-right">
                        <div class="dx-show-invalid-badge dx-textbox dx-texteditor dx-editor-outlined dx-texteditor-empty dx-widget">
                            <div class="dx-texteditor-container">
                                <div class="dx-texteditor-input-container">
                                    <input value="${(cellInfo.value ? cellInfo.value : '')}" class="form-control time" id="time" type="time" step="1"> 
                                    <div class="dx-placeholder"></div>
                                </div>
                                <div class="dx-texteditor-buttons-container"><div>
                            </div>
                        </div>
                    </div>`;

        $(html).appendTo(cellElement);
        $(".time").on("blur", function () {
            cellInfo.setValue($(this).val());
        });
    },
    dxHtmlEditorOptions: function (options) {
        return {
            height: options?.height ?? 400,
            toolbar: {
                items: [
                    'undo', 'redo', 'separator',
                    {
                        name: 'size',
                        acceptedValues: ['8pt', '10pt', '12pt', '14pt', '18pt', '24pt', '36pt'],
                    },
                    {
                        name: 'font',
                        acceptedValues: ['Arial', 'Courier New', 'Georgia', 'Impact', 'Lucida Console', 'Tahoma', 'Times New Roman', 'Verdana'],
                    },
                    'separator', 'bold', 'italic', 'strike', 'underline', 'separator',
                    'alignLeft', 'alignCenter', 'alignRight', 'alignJustify', 'separator',
                    'orderedList', 'bulletList', 'separator',
                    {
                        name: 'header',
                        acceptedValues: [false, 1, 2, 3, 4, 5],
                    }, 'separator',
                    'color', 'background', 'separator',
                    'link', 'image', 'separator',
                    'clear', 'codeBlock', 'blockquote', 'separator',
                    'insertTable', 'deleteTable',
                    'insertRowAbove', 'insertRowBelow', 'deleteRow',
                    'insertColumnLeft', 'insertColumnRight', 'deleteColumn',
                ],
            },
            mediaResizing: {
                enabled: true,
            },
        }
    },
    getDayPeriod(datetime) {
        var curHr = new Date(datetime).getHours();

        if (curHr < 12) {
            return "विहान";
        } else if (curHr < 16) {
            return "दिउँसो";
        } else {
            return "साँझा";
        }
    },
    getMonthById(id) {
        switch (id) {
            case "01":
                return "बैशाख";
                break;
            case "02":
                return "जेठ";
                break;
            case "03":
                return "असार";
                break;
            case "04":
                return "श्रावण";
                break;
            case "05":
                return "भदौ";
                break;
            case "06":
                return "आश्विन";
                break;
            case "07":
                return "कार्तिक";
                break;
            case "08":
                return "मंसिर";
                break;
            case "09":
                return "पुष";
                break;
            case "10":
                return "माघ";
                break;
            case "11":
                return "फाल्गुन";
                break;
            case "12":
                return "चैत्र";
                break;
            default:
                return "";
                break;
        }       
    }
}