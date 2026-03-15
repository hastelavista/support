app.directive('printbutton', [function () {
    return {
        template: '<div id="btn-print"></div>',
        link: function () {
            $("#btn-print").dxButton({
                hint: "Print",
                icon: "print",
                text: "print",
                onClick: function () {
                    $(".page .container").printThis({
                        imortCSS: false,
                        loadCSS: [rootPath + "css/print.css"],
                        beforePrint: function () {
                            $('qr').css('display', 'block');
                        },
                        afterPrint: function () {
                            $('qr').css('display', 'none');
                        }
                    });
                }

            })
        }
    }
}])

app.directive('rptprintbutton', [function () {
    return {
        template: '<div id="btn-print"></div>',
        link: function () {
        $("#btn-print").dxButton({
            hint: "Print",
            icon: "print",
            text: "प्रिन्ट",

            onClick: function () {
                const companyInfo = context.getCachedData(context.cacheConfig.companyInfo);
                var mitiFrom = $('#mitiFrom').val();
                var mitiTo = $('#mitiTo').val();
                //var fiscalYear = $('#fiscalYearId :selected').text();
                var title = $('h1[data-title]').text();
                var isHidden = mitiFrom ?? 'none';
                //var isFiscalYearSelected = fiscalYear != '' ? fiscalYear : 'none';


                $(".report").printThis({
                    importCSS: false,
                    header: `<div class="row style="font-family:kalimati;"> 
                            <div class="col-sm-8 col-xs-8 text-center">
                                <h3 class="text-center">${companyInfo.title}</h3> 
                                <h4 class="text-center">${companyInfo.subTitle1}, ${companyInfo.subTitle2}</h4> 
                                <p class="text-center" style="display:${isHidden}">मिति ${mitiFrom} देखि ${mitiTo} सम्म</p> 
                            </div>
                            <br />
                        </div>`,
                    loadCSS: [rootPath + "css/print.css", rootPath + "css/printLandscape.css"],
                });
            }
        })
        }
    }
}])

app.directive('modalprintbutton', [function () {
    return {
        template: '<div id="brn-print"></div>',
        link: function () {
            $("#btn-print").dxButton({
                hint: "Print",
                icon: "print",
                text: "print",
                onClick: function () {
                    $(".modal-body").printThis({
                        importCSS: false,
                        loadCSS: [rootpath + "css/print.css"]
                    });
                }
            })
        }
    }
}])

app.directive('header', [function () {
    return {
        templateUrl: rootpath + 'app/views/header.html'
    }
}])
app.directive('fotter', [function () {
    return {
        templateUrl: rootpath+'app/views/fotter.html'
    }
}])