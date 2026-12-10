import { useRef, useState } from 'react';
import Button from '../atoms/Button.jsx';
import Panel from '../atoms/Panel.jsx';

export default function StatementImport({ onFiles }) {
  const fileInput = useRef(null);
  const [dragging, setDragging] = useState(false);

  function chooseFiles(files) {
    if (files?.length) onFiles([...files]);
  }

  return (
    <Panel title="Import a statement">
      <div
        className={`import-drop${dragging ? ' drag' : ''}`}
        onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => { event.preventDefault(); setDragging(false); }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          chooseFiles(event.dataTransfer.files);
        }}
      >
        <p>Drop a PDF or CSV statement here</p>
        <Button type="button" onClick={() => fileInput.current?.click()}>Choose file</Button>
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.csv,application/pdf,text/csv"
          multiple
          hidden
          onChange={(event) => {
            chooseFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </div>
      <p className="note">
        Files are read in your browser. Review and fix each row before saving. Scanned (image-only) PDFs cannot be read.
      </p>
    </Panel>
  );
}
