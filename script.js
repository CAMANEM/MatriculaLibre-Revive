// evita reinstalar intervalos si background reinyecta script.js
if (window.__matriculaLibrePageLoaded) {
    // already active
} else {
window.__matriculaLibrePageLoaded = true;

// Array que contendra las materias y grupos que checkear en cada request
var suscripcion = [];
var extensionId = document.getElementById("extensionId");
var consolaActividad = document.getElementById("consolaActividad");

function assetUrl(kind) {
    var el = document.getElementById("extensionId");
    if (el) {
        if (kind === "gif" && el.getAttribute("data-reload-gif")) {
            return el.getAttribute("data-reload-gif");
        }
        if (kind === "single" && el.getAttribute("data-reload-single")) {
            return el.getAttribute("data-reload-single");
        }
        if (el.textContent) {
            return "chrome-extension://" + el.textContent + "/" + (kind === "gif" ? "ReloadGif.gif" : "ReloadSingle.png");
        }
    }
    return kind === "gif" ? "images/refresh.png" : "images/refresh.png";
}

window.addEventListener("message", function(event) {
  // We only accept messages from ourselves
  if (event.source != window)
    return;

  if (event.data.type && (event.data.type == "FROM_EXTENSION")) {
    console.log("Se recibieron las suscripciones en la pagina");
    if(event.data.suscripciones != undefined){
        console.log(event.data.suscripciones);
        suscripcion = event.data.suscripciones;
    }
  }
}, false);


// Aqui se sobreescribe la funcion de CargaHorarios para hacer una edicion en la linea 84 de este documento
function CargaHorarios(idMateria, idGrupo, tipo) { //si es Tipo 1 es carga normal, sino es retorno de información.
    var datosHorario;
    $(function () {
        $.ajax(
            {
                url: "frmMatricula.aspx/ConsultaHorarios",
                data: "{idMateria: '" + idMateria + "'}",
                dataType: "json",
                type: "POST",
                async: false,
                global: false,
                contentType: "application/json; charset=utf-8",
                success: function (msg) {
                    if ((msg.d != "false") || (msg.d != null)) {
                        datosHorario = jQuery.parseJSON(msg.d);
                    } else {
                        datosHorario = msg.d;
                    }
                },
                error: function (result) {
                    AccionError(result.status);
                },
                complete: function () {
                    if (tipo == 1) {
                        var horario = datosHorario;
                        var cita = horario.EstadoCita, data = horario.Horario, bloqueado = horario.EsBloqueado;
                        //Crea la estructura de la tabla
                        if (data != false) {
                            if (data != null) {
                                var htmlHorarios = "", htmlProfesores = "", htmlReservado, htmlEdificio;
                                for (var i = 0; i < data.length; i++) { //recorre el objeto de horarios para mostrar los datos
                                    if (data[i].Itinerario != null) {
                                        if (data[i].Itinerario.length > 0) { //carga los itinerarios
                                            for (var h = 0; h < data[i].Itinerario.length; h++) {
                                                if (data[i].Itinerario[h].Edificio == "ND") {
                                                    htmlEdificio = "Aula No Disponible";
                                                } else {
                                                    htmlEdificio = data[i].Itinerario[h].Edificio + '-0' + data[i].Itinerario[h].Aula;
                                                }
                                                htmlHorarios += data[i].Itinerario[h].Dia + ' ' + data[i].Itinerario[h].Inicio + '-' + data[i].Itinerario[h].Fin + '</br>' + htmlEdificio + '</br>';
                                            }
                                        } else {
                                            htmlHorarios = "Horario No Disponible";
                                        }
                                    } else {
                                        htmlHorarios = "Horario No Disponible";
                                    }
                                    if (data[i].ListaProfesores != null) {
                                        if (data[i].ListaProfesores.length > 0) { //carga los profesores
                                            for (var p = 0; p < data[i].ListaProfesores.length; p++) {
                                                htmlProfesores += data[i].ListaProfesores[p] + '</br>';
                                            }
                                        } else {
                                            htmlProfesores = "Profesor No Disponible";
                                        }
                                    } else {
                                        htmlProfesores = "Profesor No Disponible";
                                    }
                                    if (data[i].EstadoReservado) { //carga si es reservado
                                        htmlReservado = "Sí";
                                    } else {
                                        htmlReservado = "No";
                                    }
                                    var row = $("<tr>")
                                        .append($("<td class='colHoSede'>").html(data[i].Sede))
                                        .append($("<td class='colHoGrupo center'>").html(data[i].IdGrupo))
                                        .append($("<td class='colHoHorario'>").html(htmlHorarios))
                                        .append($("<td class='colHoProfesor'>").html(htmlProfesores))
                                        .append($("<td class='colHoCupo center'>").html('<span id="cupo' + idMateria + data[i].IdGrupo + '">' + data[i].CupoDisponible + '</span>'))
                                        .append($("<td class='colHoReservado center'>").html(htmlReservado))
                                        .append($("<td class='colHoEstado center'>").html(data[i].EstadoGrupo))
                                        .append($("<td class='colHoMatricular center'>").html('<img id="' + idMateria + "_" + data[i].IdGrupo + '" class="cBtnMat_' + idMateria + ' imgMatriculaGrupo cImgDesMatriculado"  src="images/notregistered.png"  title="Matricular">'))
                                    if (estaSuscrito(data[i].IdGrupo, idMateria)){
                                        row.append($("<td class='suscribir center'>").html('<img id="ReloadButton_' + idMateria + '_' + data[i].IdGrupo + '"' + 'src="'+ assetUrl("gif") +'"' + 'onClick="agregarSuscripcion('+ "'"+ idMateria +"','" + data[i].IdGrupo + "');" + '" >')); // se agrega la columna de suscripcion
                                    }
                                    else{
                                        row.append($("<td class='suscribir center'>").html('<img id="ReloadButton_' + idMateria + '_' + data[i].IdGrupo + '"' + 'src="'+ assetUrl("single") +'"' + 'onClick="agregarSuscripcion('+ "'"+ idMateria +"','" + data[i].IdGrupo + "');" + '" >')); // se agrega la columna de suscripcion
                                    }
                                    $('#bodyTableHorarios_' + idMateria).append(row);
                                    htmlHorarios = "", htmlProfesores = "";
                                }
                                var tipoMat = $('#img' + idMateria).hasClass("ccmat");
                                if (tipoMat) {
                                    var selectorGrupo = '#' + idMateria + "_" + idGrupo;
                                    $(selectorGrupo).removeClass("cImgDesMatriculado").attr({ "src": "images/registered.png", "tittle": "Eliminar Grupo." }).addClass("cImgMatriculado");
                                }
                                $('.colHoMatricular > img').css("cursor", "pointer");


                            } else {
                                $('#bodyTableHorarios_' + idMateria).append('<tr><td colspan=8>No se encontraron horarios disponibles para esta materia</td></tr>');
                            }
                        } else {
                            AccionPanelMensaje("SS", "Se ha cerrado la sesión por inactividad, por favor vuelva a ingresar al sitio web.");
                        }

                        //if (cita) {
                        //    //Crea el evento
                        //    $('.cBtnMat_' + idMateria).on("click", function () {
                        //        var idBtn = $(this).attr("id");
                        //        idGrupo = idBtn.split('_')[1];
                        //        SeleccionaGrupo(idMateria, idGrupo);
                        //    });
                        //} else {
                        //    $('.cImgDesMatriculado').remove();
                        //}
                        if ((cita) && (!bloqueado)) {
                            //Crea el evento
                            $('.cBtnMat_' + idMateria).on("click", function () {
                                var idBtn = $(this).attr("id");
                                idGrupo = idBtn.split('_')[1];
                                ObtieneGrupo(idMateria, idGrupo);
                            });

                        } else {
                            $('.cImgDesMatriculado').remove();
                        }

                        $('.imgUpdCupo').on("click", function () {
                            //var idBtn = $(this).attr("id"),
                            //idGrupo = idBtn.split('_')[1];
                            ConsultarCupo(idMateria);
                            //SeleccionaGrupo(idPrematricula, idMateria, idGrupo);

                        });
                        AccionPanelMensaje("CL", "");

                    }
                }
            });

    });
    if (tipo == 2) {
        return datosHorario;
    } else {
        return null;
    }
}


//encontrado en la linea 1013 del documento web, aqui se modifica para agregar los reload y otras cosas (por cierto este codigo esta horrible)
function AddDetalles(idMateria) {
    return '<table class="tHorariosHeader"><thead><tr>' +
        '<td class="colHoSede">Sede</td>' +
        '<td class="colHoGrupo">Grupo</td>' +
        '<td class="colHoHorario">Horario - Aula</td>' +
        '<td class="colHoProfesor">Profesor(es)</td>' +
        '<td class="colHoCupo">Cupo <img id="cupoupd_' + idMateria + '" src="images/refresh.png" class="imgUpdCupo" title="Actualizar Cupo"></td>' +
        '<td class="colHoReservado">Reservado</td>' +
        '<td class="colHoEstado">Estado</td>' +
        '<td class="colHoMatricular"></td>' +
        '<td class="colSuscribirse">Suscripcion</td>' +     // aqui agregamos una columna para poner los botones de suscripcion
    '  </tr></thead></table>' +//hasta aquí la tabla del header de horarios
        '<div class="cdivHorariosBody"><table class="tableHorarios">' +//tabla del cuerpo de horarios
            '<tbody id="bodyTableHorarios_' + idMateria + '"></tbody></table></div>';

}

function agregarSuscripcion(idMateria1, idGrupo1){
    // si ya estaba suscrito se de-suscribe y si no estaba se suscribe
    for (let index = 0; index < suscripcion.length; index++) {
        let elemento = suscripcion[index];
        if(elemento["idGrupo"]=== idGrupo1 && elemento["idMateria"]===idMateria1){ // se comparan los dos grupos
            document.getElementById("ReloadButton_" + idMateria1+"_"+idGrupo1).src = assetUrl("single");
            suscripcion.splice(index, 1);
            window.postMessage({"type": "FROM_PAGE","suscripciones": suscripcion},"*");
            return;
        }
    }
    agregarLog("Se suscribio a la materia \n");
    document.getElementById("ReloadButton_" + idMateria1+"_"+idGrupo1).src = assetUrl("gif");
    suscripcion.push({"idMateria" : idMateria1, "idGrupo" : idGrupo1});
    window.postMessage({"type": "FROM_PAGE","suscripciones": suscripcion},"*");
    return;
}

// function snippets(){
//     // intervalos
//     var interval1 = window.setInterval(imprime,3000);
//     clearInterval(interval1);
//     // Carga un objeto con los horarios
    // function imprime(){
    //     var data = CargaHorarios("IC7900",1,2);
    //     if(data!=null){
    //         console.log(data.Horario);
    //     }
    // }
// }

console.log("felicidades tec, tratas de matar la innovacion al ofuscar el codigo y hacer que no funcione en firefox, la proxima nada mas me mandas un correo y puedo ayudar con lo que uds quieran no tenian que hacer eso.");

// CallMatricular
// CargaHorarios

// consulta cupos sin bloquear la UI (para polling en paralelo)
function consultaHorariosAsync(idMateria) {
    var dfd = $.Deferred();
    $.ajax({
        url: "frmMatricula.aspx/ConsultaHorarios",
        data: "{idMateria: '" + idMateria + "'}",
        dataType: "json",
        type: "POST",
        async: true,
        global: false,
        contentType: "application/json; charset=utf-8",
        success: function (msg) {
            try {
                if ((msg.d != "false") || (msg.d != null)) {
                    dfd.resolve(jQuery.parseJSON(msg.d));
                } else {
                    dfd.resolve(msg.d);
                }
            } catch (e) {
                dfd.reject(e);
            }
        },
        error: function () {
            dfd.reject();
        }
    });
    return dfd.promise();
}

function intentarMatricularSiHayCupo(informacion, elemento) {
    if (informacion == null || informacion.Horario == null) {
        return false;
    }
    if (!hayCupo(informacion.Horario, elemento)) {
        return false;
    }
    console.log("Si hubo cupo en la suscripcion: " + elemento["idMateria"]);
    agregarLog("Si hubo cupo en la suscripcion: " + elemento["idMateria"] + "\n ");
    GeneraMatricula(elemento["idMateria"], elemento["idGrupo"]);
    // elimina suscripcion
    for (let i = 0; i < suscripcion.length; i++) {
        if (suscripcion[i].idMateria == elemento["idMateria"] && String(suscripcion[i].idGrupo) == String(elemento["idGrupo"])) {
            suscripcion.splice(i, 1);
            break;
        }
    }
    var reloadBtn = document.getElementById("ReloadButton_" + elemento["idMateria"] + "_" + elemento["idGrupo"]);
    if (reloadBtn) {
        reloadBtn.src = assetUrl("single");
    }
    window.postMessage({"type": "FROM_PAGE", "suscripciones": suscripcion}, "*");
    console.log("se matriculo la materia: " + elemento["idMateria"]);
    agregarLog("Se matriculo o se intento matricular la materia: " + elemento["idMateria"] + "\n ");
    return true;
}

var pollEnCurso = false;

// funcion que se llamara cada x segundos, la cual carga los cupos refrescados y verifica si hay cupos de las materias sucritas o no
// y si hay se matricula
function suscripcionActiva(){
    if(!(new Date(objCita.FECHA.toLocaleString()) < Date.now())){
        return;
    }
    if (pollEnCurso || suscripcion.length === 0) {
        return;
    }
    // materias unicas: una request por materia, en paralelo entre materias
    var materias = [];
    for (let i = 0; i < suscripcion.length; i++) {
        if (materias.indexOf(suscripcion[i].idMateria) === -1) {
            materias.push(suscripcion[i].idMateria);
        }
    }
    pollEnCurso = true;
    var pendientes = materias.length;
    for (let m = 0; m < materias.length; m++) {
        (function (idMateria) {
            consultaHorariosAsync(idMateria).done(function (informacion) {
                console.log("Se cargaron los cupos de " + idMateria + "- Funcion: suscripcionActiva");
                var copia = suscripcion.slice();
                for (let i = 0; i < copia.length; i++) {
                    if (copia[i].idMateria == idMateria) {
                        intentarMatricularSiHayCupo(informacion, copia[i]);
                    }
                }
            }).always(function () {
                pendientes--;
                if (pendientes <= 0) {
                    pollEnCurso = false;
                }
            });
        })(materias[m]);
    }
}

// funcion helper para agregar un log a la caja de logs
function agregarLog(texto){
    var textoElement = document.createElement('h2');
    textoElement.textContent = new Date().toLocaleTimeString() + ": " + texto;
    textoElement.style ="font-size: 1em; margin: 0;"
    consolaActividad.prepend(textoElement);
}

function estaSuscrito(idGrupo1, idMateria1){
    for (let index = 0; index < suscripcion.length; index++) {
        const suscripcionItem = suscripcion[index];
        if(suscripcionItem.idMateria == idMateria1 && suscripcionItem.idGrupo == idGrupo1){
            return true;
        }
    }
    return false;
}

// verifica si hay cupo en el objeto de informacion que contiene horarios y cupos
// ConsultaHorarios ya viene por materia; se compara por IdGrupo (IdMateria es opcional en la fila)
function hayCupo(informacion, grupo){
    for (let index = 0; index < informacion.length; index++) {
        let grupoInformacion = informacion[index];
        if(String(grupoInformacion["IdGrupo"])==String(grupo["idGrupo"])){
            if(grupoInformacion["IdMateria"] != null && grupoInformacion["IdMateria"] != grupo["idMateria"]){
                continue;
            }
            if(grupoInformacion["CupoDisponible"] > 0){
                return true;
            }
            else{
                return false;
            }
        }
    }
}

var intervaloPrincipal = window.setInterval(suscripcionActiva, 500);

// auto-aceptar dialogo "Curso en otra sede" (equivale a pulsar Sí → ObtieneGrupo)
var autoSedeEnCurso = false;
function autoAceptarOtraSede() {
    var $dlg = $("#dialogOtraSede");
    if ($dlg.length === 0 || autoSedeEnCurso) {
        return;
    }
    try {
        if (!$dlg.dialog("isOpen")) {
            return;
        }
    } catch (e) {
        return;
    }
    var $btn = $dlg.parent().find(".ui-dialog-buttonpane button").filter(function () {
        return $.trim($(this).text()) === "Sí";
    }).first();
    if ($btn.length === 0) {
        return;
    }
    autoSedeEnCurso = true;
    agregarLog("Auto-aceptando matricula en otra sede\n ");
    $btn.click();
    setTimeout(function () {
        autoSedeEnCurso = false;
    }, 2000);
}
var intervaloOtraSede = window.setInterval(autoAceptarOtraSede, 200);

// funcion para mantener la sesion viva
function heartBeat(){
    // usa una materia suscrita; si no hay, el polling ya no necesita este ping
    if(!suscripcion || suscripcion.length === 0){
        return;
    }
    var data = CargaHorarios(suscripcion[0].idMateria,1,2);
    if(data!=null){
        console.log("Heartbeat at: " + new Date().toLocaleTimeString());
    }
}

// cada 60 segundos
var intervaloHeartBeat = window.setInterval(heartBeat, 120000);


setTimeout(() => {
    // agregarLog(JSON.stringify(objCita));
    // agregarLog(JSON.stringify(CargaHorarios("IC7900", 1, 2)));
}, 3000);

} // end __matriculaLibrePageLoaded guard