// Asegurarnos de que el DOM esté completamente cargado antes de ejecutar el script
document.addEventListener('DOMContentLoaded', () => {
    // Referencias a los elementos del DOM
    const form = document.getElementById('reportForm');
    const operadorInput = document.getElementById('operador');
    const detalleInput = document.getElementById('detalle');
    const generalAlert = document.getElementById('generalAlert');
    const btnSubmit = document.getElementById('generateBtn');

    // Manejar el evento de envío del formulario
    form.addEventListener('submit', (e) => {
        // Prevenir el comportamiento por defecto (recargar la página)
        e.preventDefault();

        // 1. Limpiar estados de error previos
        resetErrors();

        // Obtener valores sin espacios extra en los extremos
        const operador = operadorInput.value.trim();
        const detalle = detalleInput.value.trim();

        // 2. Validar que los campos no estén vacíos
        let isValid = true;

        if (operador === '') {
            showError(operadorInput, 'operadorError');
            isValid = false;
        }

        if (detalle === '') {
            showError(detalleInput, 'detalleError');
            isValid = false;
        }

        // 3. Si falta información, mostrar la alerta amigable
        if (!isValid) {
            generalAlert.style.display = 'block';
            
            // Efecto visual (shake) para llamar la atención sobre la alerta
            generalAlert.animate([
                { transform: 'translateX(0)' },
                { transform: 'translateX(-5px)' },
                { transform: 'translateX(5px)' },
                { transform: 'translateX(-5px)' },
                { transform: 'translateX(5px)' },
                { transform: 'translateX(0)' }
            ], { duration: 400 });
            
            return; // Detener la ejecución si hay errores
        }

        // 4. Si todo es correcto, generar el PDF
        generarPDF(operador, detalle);
    });

    /**
     * Resetea los estilos y mensajes de error del formulario
     */
    function resetErrors() {
        // Ocultar alerta general
        generalAlert.style.display = 'none';
        
        // Quitar clases de error en inputs
        operadorInput.classList.remove('input-error');
        detalleInput.classList.remove('input-error');
        
        // Ocultar mensajes de error específicos
        document.getElementById('operadorError').style.display = 'none';
        document.getElementById('detalleError').style.display = 'none';
    }

    /**
     * Muestra el error visual para un input específico
     * @param {HTMLElement} inputElement - El elemento input/textarea que tiene el error
     * @param {string} errorId - El ID del elemento span que contiene el texto de error
     */
    function showError(inputElement, errorId) {
        inputElement.classList.add('input-error');
        document.getElementById(errorId).style.display = 'block';
    }

    /**
     * Genera y descarga el documento PDF usando jsPDF
     * @param {string} operador - Nombre del operador
     * @param {string} detalle - Detalle del registro
     */
    function generarPDF(operador, detalle) {
        // Acceder a jsPDF desde el objeto window (provisto por el script del CDN)
        const { jsPDF } = window.jspdf;
        
        // Crear nueva instancia de documento
        const doc = new jsPDF();
        
        // Dimensiones útiles
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;
        const margin = 20;

        // -- Título grande --
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(234, 88, 12); // Naranja (#ea580c)
        // Alineado al centro de la página
        doc.text("REPORTE TÉCNICO OFICIAL", pageWidth / 2, 30, { align: 'center' });

        // -- Línea divisoria debajo del título --
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.line(margin, 38, pageWidth - margin, 38);

        // -- Obtener fecha y hora actuales --
        const now = new Date();
        const fechaStr = now.toLocaleDateString('es-ES', { 
            day: '2-digit', month: '2-digit', year: 'numeric' 
        });
        const horaStr = now.toLocaleTimeString('es-ES', {
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });

        // -- Configuración para el contenido --
        doc.setFontSize(12);
        doc.setTextColor(51, 65, 85); // Gris oscuro
        
        let startY = 55;
        const lineSpacing = 10;
        const labelOffset = 45; // Distancia entre la etiqueta y el valor

        // -- Operador Técnico --
        doc.setFont('helvetica', 'bold');
        doc.text("Operador Técnico:", margin, startY);
        doc.setFont('helvetica', 'normal');
        doc.text(operador, margin + labelOffset, startY);
        
        // -- Fecha de Emisión --
        startY += lineSpacing;
        doc.setFont('helvetica', 'bold');
        doc.text("Fecha de Emisión:", margin, startY);
        doc.setFont('helvetica', 'normal');
        doc.text(fechaStr, margin + labelOffset, startY);

        // -- Hora de Registro --
        startY += lineSpacing;
        doc.setFont('helvetica', 'bold');
        doc.text("Hora de Registro:", margin, startY);
        doc.setFont('helvetica', 'normal');
        doc.text(horaStr, margin + labelOffset, startY);

        // -- Detalle del Registro --
        startY += lineSpacing * 2;
        doc.setFont('helvetica', 'bold');
        doc.text("Detalle del Registro:", margin, startY);
        
        startY += lineSpacing;
        doc.setFont('helvetica', 'normal');
        
        // El detalle puede ser largo, por lo que usamos splitTextToSize para hacer un salto de línea automático
        const textLines = doc.splitTextToSize(detalle, pageWidth - (margin * 2));
        doc.text(textLines, margin, startY);

        // -- Pie de página --
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139); // Gris claro
        doc.text(
            "Documento generado automáticamente - EEST N°1 Vicente López", 
            pageWidth / 2, 
            pageHeight - 15, 
            { align: 'center' }
        );

        // -- Descargar automáticamente el PDF --
        // Formateamos el nombre del archivo reemplazando espacios
        const safeOperadorName = operador.replace(/\s+/g, '_');
        const fileName = `Reporte_${safeOperadorName}_${now.getTime()}.pdf`;
        doc.save(fileName);
        
        // Feedback visual en el botón de éxito
        feedbackExito();
    }

    /**
     * Muestra un feedback visual en el botón tras generar el reporte
     */
    function feedbackExito() {
        const originalHtml = btnSubmit.innerHTML;
        const originalBg = btnSubmit.style.backgroundColor;
        
        // Cambiar a estado de éxito (verde)
        btnSubmit.innerHTML = '✓ ¡PDF Generado con Éxito!';
        btnSubmit.style.backgroundColor = '#10b981'; // Tailwind green-500
        
        // Restaurar estado original tras 3 segundos
        setTimeout(() => {
            btnSubmit.innerHTML = originalHtml;
            btnSubmit.style.backgroundColor = originalBg;
            
            // Opcional: limpiar el formulario tras generar con éxito
            // form.reset();
        }, 3000);
    }
});
