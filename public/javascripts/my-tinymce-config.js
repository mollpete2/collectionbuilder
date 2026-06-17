tinymce.init({
    license_key: 'gpl',
    selector: '#secttext',
    // height: 500,
    // menubar: false,
    plugins: 'code',
    toolbar: 'undo redo | ' +
    'bold italic underline opacity20Button | styles | code | brButton',
    setup: (editor) => {
      editor.ui.registry.addContextToolbar('textselection', {
        predicate: (node) => !editor.selection.isCollapsed(),
        items: 'bold italic underline opacity20Button',
        position: 'selection',
        scope: 'node'
      });
      editor.ui.registry.addToggleButton('opacity20Button', {
        text: 'Opacity 20%',    
        onAction: (_) => editor.execCommand('mceToggleFormat', false, 'opacity20'),
        onSetup: (api) => {
          api.setActive(editor.formatter.match('opacity20'));
          const changed = editor.formatter.formatChanged('opacity20', (state) => api.setActive(state));
          return () => changed.unbind();
        },
      });
      editor.ui.registry.addButton('brButton', {
        text: 'BR Button',
        onAction: function (_) {
          editor.insertContent('<br>');
        }
      });
    },  
    formats: {
      opacity20: { inline: 'span', styles: {opacity: .2}, attributes: {title: 'Opacity20'} }
    },
    style_formats: [
      {title: 'Opacity 20', inline: 'span', styles: {opacity: .2}}
    ],
    // // The following option is used to append style formats rather than overwrite the default style formats.
    style_formats_merge: true,
    

  })